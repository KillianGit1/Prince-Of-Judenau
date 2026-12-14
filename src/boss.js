// Boss-Kampf: Arena-Auslöser, Angriffsmuster, Projektile, Schaden & Tod.
// Reine Logik (kein Phaser). GameScene zeigt boss/projectiles nur an.
import { BOSS_DEFS, HUSO_TRUCK } from './config.js';

const GRAVITY = 1500;
const WINDUP = { charge: 0.7, slam: 0.55, throw: 0.5, summon: 0.9, tire: 0.55, truck: 0.7 };
// Zustände, in denen Huso im LKW sitzt (unverwundbar, Boss-Körper ausgeblendet)
export const TRUCK_STATES = new Set(['truckBoard', 'truckRev', 'truckDrive', 'truckCrash']);

export function makeBoss(levelNum, arena, groundY) {
  const def = BOSS_DEFS[levelNum];
  const w = Math.round(56 * def.scale * (def.wMul || 1));
  const h = Math.round(84 * def.scale);
  return {
    tier: def.tier, name: def.name, def, w, h,
    x: arena.right - w - 80, y: -300, vx: 0, vy: 0, facing: -1,
    hp: def.hp, maxHp: def.hp,
    state: 'dormant', pose: 'walk', t: 0, anim: 0, cd: 1.2,
    last: null, next: null, flash: 0, hitCd: 0, enraged: 0,
    onGround: false, chain: 0, shortWindup: false, truck: null, truckCd: 4, truckTarget: 0, pendingTire: 0, dashDir: 1, moving: false, recoverT: 0, stunT: 0, landed: false
  };
}

const overlap = (a, b, pad = 0) =>
  a.x + a.w - pad > b.x + pad && a.x + pad < b.x + b.w - pad &&
  a.y + a.h - pad > b.y + pad && a.y + pad < b.y + b.h - pad;

function emit(g, visible = true) {
  const b = g.level.boss;
  g.h.boss({ visible, name: b.name, tier: b.tier, hp: Math.max(0, b.hp), maxHp: b.maxHp, enraged: b.enraged, level: g.levelNum });
}

function fall(b, dt, groundY) {
  const was = b.onGround;
  b.vy = Math.min(1100, b.vy + GRAVITY * dt);
  b.y += b.vy * dt;
  b.onGround = false;
  if (b.y + b.h >= groundY && b.vy >= 0) {
    b.y = groundY - b.h; b.vy = 0; b.onGround = true;
    return !was;                          // true = gerade gelandet
  }
  return false;
}

function clampArena(b, A) {
  const minX = A.x1 + 30, maxX = A.right - b.w;
  if (b.x <= minX) { b.x = minX; return -1; }
  if (b.x >= maxX) { b.x = maxX; return 1; }
  return 0;
}

const toWalk = (b) => { b.state = 'walk'; b.t = 0; b.cd = b.def.cd * (1 - 0.22 * b.enraged); b.pose = 'walk'; };
const toRecover = (b, time, pose) => { b.state = 'recover'; b.t = 0; b.recoverT = time; b.pose = pose; };

function startFight(g) {
  const b = g.level.boss;
  g.fightLocked = true;
  b.state = 'intro'; b.t = 0; b.y = -260; b.vy = 0; b.pose = 'jump'; b.landed = false;
  g.h.toast(`${b.name} erscheint!`, 2600);
  emit(g);
}

function pickAttack(g) {
  const b = g.level.boss, lv = g.level;
  let pool = b.def.attacks.filter((a) => a !== b.last);
  if (b.truckCd > 0) pool = pool.filter((a) => a !== 'truck');     // LKW nicht dauernd
  if (!pool.length) pool = b.def.attacks.filter((a) => a !== 'truck');
  if (!pool.length) pool = b.def.attacks.slice();
  const minions = lv.enemies.filter((e) => e.minion && e.alive).length;
  if (minions >= 3) pool = pool.filter((a) => a !== 'summon') || pool;
  if (!pool.length) pool = ['charge'];
  const atk = pool[Math.floor(Math.random() * pool.length)];
  b.next = atk; b.last = atk; b.state = 'windup'; b.t = 0; b.shortWindup = false;
}

function throwSacks(g) {
  const b = g.level.boss, p = g.player, lv = g.level;
  const n = b.tier >= 5 ? 3 : b.tier >= 4 ? 2 : (b.enraged ? 2 : 1);
  const bx = b.x + b.w / 2;
  for (let i = 0; i < n; i++) {
    const t = 0.85 + i * 0.22;
    const gr = 900;
    const x0 = bx + b.facing * 18, y0 = b.y + 14;
    const tx = p.x + p.w / 2 - 12 + (i - (n - 1) / 2) * 80 + p.vx * 0.25;
    const ty = p.y + p.h / 2 - 12;
    g.projectiles.push({
      kind: 'sack', x: x0, y: y0, w: 24, h: 24,
      vx: (tx - x0) / t, vy: (ty - y0 - 0.5 * gr * t * t) / t, grav: gr, life: 4
    });
  }
  g.h.sound.slash();
}

function spawnWave(g, dir) {
  const b = g.level.boss, lv = g.level;
  const bx = b.x + b.w / 2;
  g.projectiles.push({
    kind: 'wave', x: dir > 0 ? bx + 10 : bx - 50, y: lv.groundY - 26, w: 40, h: 26,
    vx: dir * (230 + 22 * b.tier + 40 * b.enraged), vy: 0, grav: 0, life: 2.4
  });
}

function summon(g) {
  const b = g.level.boss, lv = g.level, A = lv.arena;
  const bx = b.x + b.w / 2;
  const want = b.tier >= 5 ? 3 : 2;
  for (let i = 0; i < want; i++) {
    if (lv.enemies.filter((e) => e.minion && e.alive).length >= 4) break;
    const side = i % 2 ? 1 : -1;
    const x = Math.max(A.x1 + 40, Math.min(A.right - 60, bx + side * (80 + i * 28)));
    lv.enemies.push({
      type: 'mouse', label: 'Maus', x, y: lv.groundY - 18, w: 28, h: 18,
      vx: side * 130, vy: 0, minX: A.x1 + 30, maxX: A.right, hp: 1, facing: side,
      phase: Math.random() * 6, flash: 0, alive: true, speed: 130, knock: 0, minion: true, baseHp: 1, armorTier: 0
    });
    g.h.sparks(x + 14, lv.groundY - 12, '#fb923c', 8);
  }
  g.h.sound.roar();
}

function spawnTire(g) {
  const b = g.level.boss, lv = g.level;
  const bx = b.x + b.w / 2;
  g.projectiles.push({
    kind: 'tire', x: bx + b.facing * (b.w / 2 + 6) - 17, y: lv.groundY - 34, w: 34, h: 34,
    vx: b.facing * (300 + 45 * b.enraged), vy: 0, grav: 0, life: 6
  });
  g.h.sound.slash();
}

const truckParts = (tr) => {                 // Koffer (hoch) und Fahrerhaus (niedriger), je nach Fahrtrichtung
  const T = HUSO_TRUCK;
  return tr.dir > 0
    ? [{ off: 0, w: T.boxW, h: T.h }, { off: T.boxW, w: T.cabW, h: T.cabH }]
    : [{ off: 0, w: T.cabW, h: T.cabH }, { off: T.cabW, w: T.boxW, h: T.h }];
};

function boardTruck(g) {
  const b = g.level.boss, lv = g.level, A = lv.arena, T = HUSO_TRUCK, p = g.player;
  const bx = b.x + b.w / 2, px = p.x + p.w / 2;
  const dir = Math.sign(px - bx) || -1;
  const minX = A.x1 + 10, maxX = A.right - T.w + 30;
  const x = dir > 0 ? b.x : b.x + b.w - T.w;
  b.truck = { x: Math.max(minX, Math.min(maxX, x)), w: T.w, h: T.h, dir, speed: 0 };
  b.facing = dir;
  b.state = 'truckBoard'; b.t = 0; b.pose = 'walk'; b.moving = false;
  g.h.sparks(bx, lv.groundY - 30, '#e2e8f0', 18);               // Rauchwolke beim Einsteigen
  g.h.sound.crash();
}

function truckExhaust(g) {
  const tr = g.level.boss.truck;
  return { x: tr.dir > 0 ? tr.x + 134 : tr.x + 66, y: g.level.groundY - 72 };
}

function leaveTruck(g) {
  const b = g.level.boss, lv = g.level, A = lv.arena, tr = b.truck;
  b.truck = null;
  b.x = tr.dir > 0 ? tr.x + tr.w - b.w - 8 : tr.x + 8;          // steigt auf der Fahrerhaus-Seite aus
  clampArena(b, A);
  b.y = lv.groundY - b.h; b.vy = 0; b.onGround = true;
  b.state = 'stun'; b.t = 0; b.stunT = 1.8; b.pose = 'stun'; b.facing = -tr.dir;
  b.truckCd = HUSO_TRUCK.cooldown * (b.enraged ? 0.66 : 1);
  g.h.sparks(b.x + b.w / 2, b.y + b.h * 0.5, '#e2e8f0', 16);
  g.h.sound.land();
}

function execute(g) {
  const b = g.level.boss, p = g.player;
  const px = p.x + p.w / 2, bx = b.x + b.w / 2;
  b.t = 0;
  switch (b.next) {
    case 'charge':
      b.state = 'charge'; b.dashDir = b.facing; g.h.sound.slash(); break;
    case 'slam':
      b.state = 'jump'; b.vy = -700; b.onGround = false;
      b.vx = Math.max(-320, Math.min(320, (px - bx) / 0.93));
      b.chain = (b.enraged >= 1 && b.tier >= 3 && !b.shortWindup) ? 1 : 0;
      g.h.sound.jump(); break;
    case 'throw':
      throwSacks(g); toRecover(b, 0.55, 'smash'); break;
    case 'summon':
      summon(g); toRecover(b, 0.7, 'smash'); break;
    case 'tire':
      spawnTire(g);
      if (b.enraged) b.pendingTire = 0.7;                        // wütend: zweiter Reifen hinterher
      toRecover(b, 0.55, 'smash'); break;
    case 'truck':                                                // erst auf die andere Arena-Seite laufen (Anlauf), dann einsteigen
      b.state = 'truckPrep'; b.t = 0;
      b.truckTarget = px < (g.level.arena.x1 + g.level.arena.right) / 2 ? g.level.arena.right - b.w - 10 : g.level.arena.x1 + 30;
      b.last = 'truck'; break;
  }
}

function maybeEnrage(g) {
  const b = g.level.boss, frac = b.hp / b.maxHp;
  if (b.enraged < 1 && frac <= 0.5) {
    b.enraged = 1; g.shake = 0.4; g.h.sound.roar();
    g.h.toast(`${b.name} ist wütend!`, 2200);
  } else if (b.tier >= 5 && b.enraged < 2 && frac <= 0.25) {
    b.enraged = 2; g.shake = 0.5; g.h.sound.roar();
    g.h.toast(`${b.name} rastet aus!`, 2200);
  }
}

/** Treffer auf den Boss (Schwert oder Draufspringen). Gibt true zurück, wenn er Schaden nahm. */
export function hitBoss(g, n = 1) {
  const b = g.level && g.level.boss;
  if (!b || b.hp <= 0) return false;
  if (b.hitCd > 0 || ['dormant', 'intro', 'dying', 'dead'].includes(b.state) || TRUCK_STATES.has(b.state)) return false;
  b.hp = Math.max(0, b.hp - n);
  b.flash = 0.14; b.hitCd = 0.12;
  g.h.sound.hitEnemy('rat');
  g.h.sparks(b.x + b.w / 2, b.y + b.h * 0.4, '#fde047', 10);
  g.hitStop = Math.max(g.hitStop, 0.04);
  if (b.hp <= 0) {
    b.state = 'dying'; b.t = 0; b.pose = 'stun';
    g.projectiles.length = 0;
    for (const e of g.level.enemies) if (e.minion && e.alive) { e.alive = false; g.h.sparks(e.x + 14, e.y + 9, '#fb923c', 8); }
    g.h.sound.roar();
  } else {
    maybeEnrage(g);
  }
  emit(g);
  return true;
}

function finishDeath(g) {
  const lv = g.level, b = lv.boss;
  const bx = b.x + b.w / 2;
  b.state = 'dead';
  g.fightLocked = false;
  lv.goal.locked = false;
  let tower = false;
  for (const o of lv.obstacles) if (o.tower && !o.destroyed) { o.disabled = false; tower = true; g.h.sparks(o.x + o.w / 2, o.y, '#fde047', 6); }
  g.addScore(1000 * b.tier, bx, b.y - 20, true);
  g.dropCoins(bx, b.y + b.h * 0.4, b.tier);                      // Boss-Beute: Nummer des Bosses = Euro
  g.h.sound.levelClear();
  g.shake = 0.5;
  if (lv.shop) { lv.shop.active = true; g.h.shopAppear(lv.shop); }
  g.h.toast(tower ? `${b.name} besiegt! Die Prinzessin erscheint – rette sie!`
    : lv.shop ? `${b.name} besiegt! Sammle die Münzen – der Händler ist da!` : `${b.name} besiegt! Das Tor ist offen!`, 4600);
  g.h.boss({ visible: false });
  g.save();
  g.h.hud();
}

export function updateBoss(g, dt, now) {
  const lv = g.level, b = lv.boss;
  if (!b || b.state === 'dead') return;
  const p = g.player, def = b.def, A = lv.arena, S = g.h.sound;
  b.t += dt; b.anim += dt;
  if (b.flash > 0) b.flash -= dt;
  if (b.hitCd > 0) b.hitCd -= dt;
  if (b.truckCd > 0 && b.state !== 'dormant') b.truckCd -= dt;
  if (b.pendingTire > 0) { b.pendingTire -= dt; if (b.pendingTire <= 0) spawnTire(g); }

  const px = p.x + p.w / 2, bx = b.x + b.w / 2;
  const dir = Math.sign(px - bx) || b.facing;
  const spd = 1 + 0.22 * b.enraged;

  switch (b.state) {
    case 'dormant':
      if (p.x > A.triggerX) startFight(g);
      return;

    case 'intro':
      if (fall(b, dt, lv.groundY)) {
        g.shake = 0.45; S.land(); S.roar();
        g.h.sparks(bx, lv.groundY, '#fde047', 14);
        b.landed = true; b.t = 0; b.pose = 'walk';
      }
      if (b.landed && b.t > 1.3) { toWalk(b); b.cd = 1.0; }
      break;

    case 'walk': {
      b.pose = 'walk'; b.facing = dir;
      const dist = Math.abs(px - bx);
      b.moving = dist > 100;
      if (b.moving) b.x += dir * def.speed * spd * dt;
      clampArena(b, A);
      b.cd -= dt;
      if (b.cd <= 0) pickAttack(g);
      break;
    }

    case 'windup': {
      b.pose = 'windup';
      if (b.next !== 'charge' || b.t < 0.25) b.facing = dir;     // Sturmrichtung wird kurz vor dem Start fixiert
      const need = WINDUP[b.next] * (1 - 0.15 * b.enraged) * (b.shortWindup ? 0.45 : 1);
      if (b.t >= need) execute(g);
      break;
    }

    case 'charge': {
      b.pose = 'charge';
      b.x += b.dashDir * def.charge * spd * dt;
      if (Math.random() < 0.5) g.h.grain(b.x + b.w / 2 - b.dashDir * 20, lv.groundY, lv.grain, 1, 40);
      const wall = clampArena(b, A);
      if (wall !== 0) {
        b.state = 'stun'; b.t = 0; b.stunT = 1.1; b.pose = 'stun';
        g.shake = 0.35; S.land(); g.h.sparks(b.x + b.w / 2, b.y + b.h * 0.3, '#fde047', 12);
      } else if (b.t > 1.3) {
        toRecover(b, 0.5, 'smash');
      }
      break;
    }

    case 'jump': {
      b.pose = 'jump';
      b.x += b.vx * dt;
      clampArena(b, A);
      if (fall(b, dt, lv.groundY)) {
        g.shake = 0.35; S.land();
        g.h.grain(b.x + b.w / 2, lv.groundY, lv.grain, 10, 120);
        spawnWave(g, -1); spawnWave(g, 1);
        if (b.chain > 0) {                                            // wütend: sofort zweiter Sprung
          b.chain -= 1; b.next = 'slam'; b.state = 'windup'; b.t = 0; b.shortWindup = true;
        } else {
          toRecover(b, 0.6, 'smash');
        }
      }
      break;
    }

    case 'truckPrep': {
      b.pose = 'walk'; b.moving = true;
      const d = Math.sign(b.truckTarget - b.x) || 1;
      b.facing = d;
      b.x += d * Math.min(Math.abs(b.truckTarget - b.x), def.speed * 2.6 * spd * dt);
      clampArena(b, A);
      if (Math.abs(b.truckTarget - b.x) < 6 || b.t > 2.4) boardTruck(g);
      break;
    }

    case 'truckBoard':
      if (b.t >= 0.45) { b.state = 'truckRev'; b.t = 0; S.honk(); }
      break;

    case 'truckRev': {                                          // Motor heulen lassen (Vorwarnung)
      if (Math.random() < dt * 16) { const ex = truckExhaust(g); g.h.sparks(ex.x, ex.y, '#cbd5e1', 2); }
      if (b.t >= 0.95 * (1 - 0.15 * b.enraged)) { b.state = 'truckDrive'; b.t = 0; b.truck.speed = 0; S.roar(); }
      break;
    }

    case 'truckDrive': {
      const tr = b.truck, T = HUSO_TRUCK;
      tr.speed = Math.min(T.speed * (1 + 0.1 * b.enraged), tr.speed + T.accel * dt);
      const oldX = tr.x;
      tr.x += tr.dir * tr.speed * dt;
      const minX = A.x1 + 10, maxX = A.right - T.w + 30;
      let crashed = false;
      if (tr.x <= minX) { tr.x = minX; crashed = true; } else if (tr.x >= maxX) { tr.x = maxX; crashed = true; }
      // Überfahren: überstrichener Bereich von Koffer und Fahrerhaus (kein Durchtunneln bei niedriger Bildrate)
      for (const part of truckParts(tr)) {
        const sx = Math.min(oldX, tr.x) + part.off, sw = Math.abs(tr.x - oldX) + part.w;
        if (sx < p.x + p.w - 4 && sx + sw > p.x + 4 && lv.groundY - part.h < p.y + p.h - 9 && lv.groundY > p.y + 9) {
          g.heavyHit(T.damage, tr.dir);
          break;
        }
      }
      if (Math.random() < 0.6) g.h.grain(tr.dir > 0 ? tr.x : tr.x + tr.w, lv.groundY, lv.grain, 1, 50);
      if (crashed) {
        b.state = 'truckCrash'; b.t = 0; g.shake = 0.6; S.crash();
        g.h.sparks(tr.dir > 0 ? tr.x + tr.w : tr.x, lv.groundY - 30, '#fde047', 14);
      }
      break;
    }

    case 'truckCrash':
      if (b.t >= 0.6) leaveTruck(g);
      break;

    case 'stun':
      b.pose = 'stun';
      if (b.t >= b.stunT) toWalk(b);
      break;

    case 'recover':
      if (b.t >= b.recoverT) toWalk(b);
      break;

    case 'dying':
      b.pose = 'stun'; g.shake = Math.max(g.shake, 0.08);
      if (Math.random() < dt * 14) {
        g.h.sparks(b.x + Math.random() * b.w, b.y + Math.random() * b.h, Math.random() < 0.5 ? '#fde047' : '#ef4444', 6);
      }
      if (b.t >= 1.8) finishDeath(g);
      return;
  }

  // Berührung mit dem Spieler: von oben draufspringen = Treffer, sonst Schaden
  if (b.state !== 'intro' && !TRUCK_STATES.has(b.state) && overlap(p, b, 6)) {
    const stomp = p.vy > 40 && p.y + p.h - p.vy * dt <= b.y + 22;
    if (stomp) {
      if (hitBoss(g, 1)) p.vy = -380;
    } else if (b.state !== 'stun') {
      g.damagePlayer(b.x + b.w / 2, b.name);
    }
  }
}

export function updateProjectiles(g, dt) {
  const lv = g.level, p = g.player, A = lv.arena;
  for (let i = g.projectiles.length - 1; i >= 0; i--) {
    const q = g.projectiles[i];
    q.life -= dt;
    q.x += q.vx * dt;
    if (q.grav) { q.vy += q.grav * dt; q.y += q.vy * dt; }
    let dead = q.life <= 0;
    if (q.kind === 'sack' && q.y + q.h >= lv.groundY) {
      dead = true; g.h.grain(q.x + q.w / 2, lv.groundY, lv.grain, 8, 80);
    }
    if ((q.kind === 'wave' || q.kind === 'tire') && A && (q.x + q.w < A.x1 - 40 || q.x > lv.worldW)) dead = true;
    if (!dead && overlap(q, p, 3)) {
      g.damagePlayer(q.x + q.w / 2, q.kind === 'wave' ? 'Schockwelle' : q.kind === 'tire' ? 'Reifen' : 'Getreidesack');
      if (q.kind === 'sack') dead = true;
    }
    if (dead) { q.dead = true; g.projectiles.splice(i, 1); }
  }
}
