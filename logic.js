// Spiellogik OHNE Phaser-Abhängigkeit: Physik, Kampf, Gegner-KI, Fortschritt.
// Das Rendering (scenes/GameScene.js) liest nur den Zustand und setzt Sprites.
import { MAX_LEVEL, CHEF, CHEF_CHANCE, SHOP, SWORD_REACH, RIFLE, ENEMY_COINS } from './config.js';
import { buildLevel } from './levels.js';
import { getInput } from './input.js';
import { resolveX, resolveY } from './collide.js';
import { updateBoss, updateProjectiles, hitBoss } from './boss.js';
import { loadSave, writeSave } from './save.js';

export class GameLogic {
  /**
   * @param hooks  { sound, toast(msg,ms), hud(), sparks(x,y,color,n), grain(x,y,grain,n,spread),
   *                 levelLoaded(), victory(score) }
   */
  constructor(hooks) {
    this.h = Object.assign({
      view: () => ({ l: 0, r: 1300 }), chef() {}, structureDestroyed() {}, armorBreak() {},
      money() {}, shopAppear() {}, shopNear() {}, shopOpen() {}
    }, hooks);
    this.chefChance = CHEF_CHANCE;           // 5 % pro Level (zum Testen überschreibbar)
    this.chef = null;
    this.tesla = null;
    const sv = loadSave();
    this.maxUnlocked = sv.maxUnlocked;
    this.score = 0;                          // Punkte zählen pro Run (Start bei 0)
    this.money = 0;                          // Euro (Münzen), pro Run
    this.ammo = 0;                           // Munition fürs Luftdruckgewehr
    this.up = { rifle: 0, reach: 0, dmg: 0, shoes: 0 };   // gekaufte Upgrades (Stufen)
    this.bullets = [];
    this.shopNear = false;
    this.runCounter = 1;
    this.run = { id: 1, cleared: 0, valid: true };   // Run = Spielstart bis Game Over/Sieg
    this.levelNum = 1;
    this.level = null;
    this.paused = false;
    this.elapsed = 0;
    this.shake = 0;
    this.hitStop = 0;
    this.slashes = [];
    this.projectiles = [];
    this.fightLocked = false;
    this.player = this.newPlayer(64, 375, 5);
  }

  newPlayer(x, y, hp, shield = 0) {
    return {
      x, y, w: 28, h: 50, vx: 0, vy: 0, facing: 1,
      onGround: false, crouching: false,
      hp, maxHp: 5,                 // rote Herzen (auffüllbar)
      shield, maxShield: 5,         // blaue Herzen (Schild, nicht auffüllbar, geht zuerst verloren)
      invuln: 0.35, slashTimer: 0, slashCd: 0, shootCd: 0, shootTimer: 0,
      stride: 0, stepCd: 0,
      safeX: x, safeY: y            // letzte sichere Bodenposition (für Neustart nach Grubensturz)
    };
  }

  /** +1 rotes Herz; sind die roten voll, stattdessen +1 blaues Schild-Herz. Gibt 'red' | 'blue' | 'full' zurück. */
  /** Neuer Run: Punkte 0, Level-Zähler 0. Nur ein Start bei Level 1 zählt für die Bestenliste. */
  startRun(levelNum = 1) {
    this.runCounter += 1;
    this.run = { id: this.runCounter, cleared: 0, valid: levelNum === 1 };
    this.score = 0;
    this.money = 0; this.ammo = 0; this.up = { rifle: 0, reach: 0, dmg: 0, shoes: 0 };
    this.loadLevel(levelNum, false);
  }

  /** Punkte vergeben; mit Position (x,y) erscheint ein "+N"-Popup an dieser Stelle der Welt. */
  addScore(n, x, y, big = false) {
    if (n <= 0) return;
    this.score += n;
    if (x !== undefined) this.h.points(x, y, n, big);
  }

  gainHeart() {
    const p = this.player;
    if (p.hp < p.maxHp) { p.hp += 1; return 'red'; }
    if (p.shield < p.maxShield) { p.shield += 1; return 'blue'; }
    return 'full';
  }

  /** Schaden: zuerst geht ein blaues Herz verloren, dann ein rotes. true = alle Herzen weg. */
  loseHeart() {
    const p = this.player;
    if (p.shield > 0) p.shield -= 1; else p.hp -= 1;
    return p.hp <= 0;
  }

  heartMessage(kind) {
    if (kind === 'red') return '+1 rotes Herz';
    if (kind === 'blue') return 'Herzen voll: +1 blaues Schild-Herz';
    return 'Alle Herzen & Schilde voll';
  }

  triggerGameOver() {
    this.player.hp = 0;
    this.paused = true;
    this.h.sound.gameOver();
    this.h.hud();
    this.h.gameOver(this.score, this.levelNum, { ...this.run });
  }

  /** Level neu starten mit den Herzen/Punkten vom Levelbeginn (kein Heilungs-Trick). */
  restartLevel() {
    const st = this.start;
    this.loadLevel(this.levelNum, false);
    if (st) {
      this.player.hp = st.hp; this.player.shield = st.shield; this.score = st.score;
      this.money = st.money; this.ammo = st.ammo; this.up = { ...st.up };
      this.start = st;
      this.h.hud();
    }
  }

  save() {
    if (this.levelNum > this.maxUnlocked) this.maxUnlocked = Math.min(MAX_LEVEL, this.levelNum);
    writeSave(this.maxUnlocked, this.score);
  }

  loadLevel(num, keepHp = false) {
    const lv = Math.max(1, Math.min(MAX_LEVEL, num));
    this.levelNum = lv;
    this.level = buildLevel(lv);
    this.paused = false;
    this.elapsed = 0;
    this.slashes = [];
    this.projectiles = [];
    this.fightLocked = false;
    const hp = keepHp ? this.player.hp : 5;
    const shield = keepHp ? this.player.shield : 0;
    this.player = this.newPlayer(this.level.spawn.x, this.level.spawn.y, hp, shield);
    this.start = { hp, shield, score: this.score, money: this.money, ammo: this.ammo, up: { ...this.up } };
    this.bullets = [];
    this.shopNear = false;
    this.save();
    this.h.levelLoaded();
    this.h.hud();
    this.setupChef();
    const armorNote = { 17: 'Gegner tragen jetzt Rüstung!', 33: 'Die Rüstung wird stärker!', 49: 'Stärkste Rüstung – Vorsicht!' }[lv];
    if (lv === MAX_LEVEL) this.h.toast('LEVEL 50: Erklimme den Speicher-Turm und befreie die Prinzessin!', 5000);
    else this.h.toast(`Level ${lv}/50 • ${armorNote || 'Boden: ' + this.level.grain.name}`, armorNote ? 4200 : 3600);
  }

  /** Schwerer, nicht blockbarer Treffer (Tesla, Huso-LKW): n Herzen, zuerst blaue. dir = Rückstoß-Richtung. */
  heavyHit(n, dir = -1) {
    const p = this.player;
    if (p.invuln > 0 || this.paused) return false;
    let dead = false;
    for (let i = 0; i < n && !dead; i++) dead = this.loseHeart();
    p.invuln = 1.5; p.vx = dir * 260; p.vy = -320; p.onGround = false;
    this.shake = 0.6;
    this.h.sound.hurt();
    this.h.sparks(p.x + p.w / 2, p.y + p.h / 2, '#ef4444', 14);
    this.h.hud();
    if (dead) this.triggerGameOver();
    return true;
  }

  // ------------------------------------------------- Monster-Schaden & Rüstung
  /** Schaden an einem Monster. Zuerst geht die Rüstung kaputt (solange hp > baseHp). true = besiegt. */
  damageEnemy(e, n = 1) {
    const armored = e.armorTier > 0 && e.hp > e.baseHp;
    e.hp -= n;
    e.flash = 0.16;
    const sound = this.h.sound;
    if (armored && e.hp > e.baseHp) {
      sound.clang();                                     // Rüstung hält (metallisches Klirren)
      this.h.sparks(e.x + e.w * 0.5, e.y + e.h * 0.4, '#e2e8f0', 7);
    } else {
      if (armored) { this.h.armorBreak(e); sound.armorBreak(); }   // Rüstung bricht ab
      sound.hitEnemy(e.type);
      this.h.sparks(e.x + e.w * 0.5, e.y + e.h * 0.5, '#fde047', 9);
    }
    return e.hp <= 0;
  }

  // ------------------------------------------- Event "Da Chef kummt!" (Tesla)
  /** Beim Levelstart auswürfeln (5 %). In Boss-Leveln: 50 % davor, 50 % mitten im Bosskampf. */
  setupChef() {
    this.tesla = null;
    this.chef = null;
    this.h.chef({ on: false });
    if (Math.random() >= this.chefChance) return;
    const lv = this.level;
    const inFight = Boolean(lv.boss) && Math.random() < 0.5;
    const playEnd = lv.arena ? lv.arena.triggerX : lv.worldW;
    this.chef = inFight
      ? { kind: 'fight', delay: 3 + Math.random() * 9, t: 0, state: 'armed' }
      : { kind: 'pos', triggerX: playEnd * (0.3 + 0.5 * Math.random()), t: 0, state: 'armed' };
  }

  /** Warnung starten (auch von außen aufrufbar, z. B. zum Testen). */
  startChefWarning() {
    if (!this.chef) this.chef = { kind: 'pos', triggerX: 0, t: 0, state: 'armed' };
    if (this.chef.state !== 'armed') return;
    this.chef.state = 'warn';
    this.chef.t = 0;
    this.h.sound.warning();
    this.h.chef({ on: true, dur: CHEF.warn });
  }

  spawnTesla() {
    const v = this.h.view();
    this.chef.state = 'drive';
    this.tesla = { x: v.r + 80, y: this.level.groundY - CHEF.h, w: CHEF.w, h: CHEF.h, vx: -CHEF.speed, t: 0, hit: new Set() };
    this.h.sound.honk();
    this.h.chef({ on: false });
  }

  updateChef(dt) {
    const c = this.chef, p = this.player, lv = this.level;
    if (!c) return;
    if (c.state === 'armed') {
      if (c.kind === 'pos') {
        if (p.x > c.triggerX) this.startChefWarning();
      } else if (lv.boss && this.fightLocked && ['walk', 'windup', 'charge', 'jump', 'recover', 'stun'].includes(lv.boss.state)) {
        c.t += dt;                                        // Zeit seit Kampfbeginn
        if (c.t >= c.delay) this.startChefWarning();
      }
    } else if (c.state === 'warn') {
      c.t += dt;
      if (c.t >= CHEF.warn) this.spawnTesla();
    }
    if (this.tesla) this.updateTesla(dt);
  }

  updateTesla(dt) {
    const t = this.tesla, lv = this.level, p = this.player;
    const oldX = t.x;
    t.x += t.vx * dt;
    t.t += dt;
    // überstrichener Bereich dieses Schritts (bei hohem Tempo kein Durchtunneln)
    const sw = { x: Math.min(oldX, t.x), y: t.y, w: Math.abs(t.x - oldX) + t.w, h: t.h };
    const hits = (r, inset = 0, insetY = inset) =>
      sw.x < r.x + r.w - inset && sw.x + sw.w > r.x + inset && sw.y < r.y + r.h - insetY && sw.y + sw.h > r.y + insetY;

    const v = this.h.view();
    if (t.x < v.r && t.x + t.w > v.l) this.shake = Math.max(this.shake, 0.12);

    // Strukturen im Weg werden zerstört
    for (const o of lv.obstacles) {
      if (o.disabled || o.destroyed || !hits(o)) continue;
      o.destroyed = true;
      o.disabled = true;
      this.h.sound.crash();
      this.h.structureDestroyed(o);
    }

    // Monster: je 5 Schaden (einmal pro Fahrt)
    for (const e of lv.enemies) {
      if (!e.alive || t.hit.has(e) || !hits(e)) continue;
      t.hit.add(e);
      if (this.damageEnemy(e, CHEF.damage)) {
        e.alive = false;
        this.enemyDrop(e);
        this.h.sparks(e.x + e.w * 0.5, e.y + e.h * 0.5, '#fb923c', 12);
      } else {
        e.vx = -260; e.knock = 0.3;
      }
    }
    const b = lv.boss;
    if (b && !t.hit.has(b) && !['dormant', 'intro', 'dying', 'dead'].includes(b.state) && hits(b)) {
      t.hit.add(b);
      hitBoss(this, CHEF.damage);
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {     // Boss-Geschosse werden überfahren
      if (hits(this.projectiles[i])) { this.h.sparks(this.projectiles[i].x, this.projectiles[i].y, '#e2e8f0', 6); this.projectiles.splice(i, 1); }
    }

    // Spieler: 5 Herzen Schaden – außer man springt über den Wagen
    if (!t.hit.has(p) && p.invuln <= 0 && hits(p, 4, 9)) {      // 9 px Sprung-Toleranz über dem Dach
      t.hit.add(p);
      this.heavyHit(CHEF.damage, -1);
    }

    // links aus dem Bild gefahren -> verschwindet
    if (t.x + t.w < v.l - 80 || t.t > 6) {
      this.tesla = null;
      this.chef.state = 'done';
    }
  }

  // ---------------------------------------------------------------- Kampf
  /** Monster besiegt (Schwert oder Gewehr): Punkte, Effekte. */
  slayEnemy(e) {
    e.alive = false;
    this.enemyDrop(e);
    this.addScore(e.minion ? 0 : e.type === 'rat' ? 250 : e.type === 'pigeon' ? 180 : 120, e.x + e.w * 0.5, e.y - 6);
    this.save();
    this.h.hud();
    this.h.sparks(e.x + e.w * 0.5, e.y + e.h * 0.5, '#fb923c', 12);
  }

  get swordReach() { return SWORD_REACH * (1 + SHOP.reach.step * this.up.reach); }
  get swordDamage() { return 1 + this.up.dmg; }

  performSlash() {
    const p = this.player;
    if (this.paused || p.slashCd > 0) return;
    p.slashTimer = 0.17;
    p.slashCd = 0.3;
    this.h.sound.slash();

    const reachW = this.swordReach, reachH = 44;
    const dmg = this.swordDamage;
    const hx = p.facing === 1 ? p.x + p.w - 4 : p.x - reachW + 4;
    const hy = p.y + 4;
    this.slashes.push({
      x: p.facing === 1 ? p.x + p.w + 8 : p.x - 8,
      y: p.y + p.h * 0.44, facing: p.facing, life: 0.15, maxLife: 0.15, reach: reachW
    });

    for (const e of this.level.enemies) {
      if (!e.alive) continue;
      const hit = hx < e.x + e.w && hx + reachW > e.x && hy < e.y + e.h && hy + reachH > e.y;
      if (!hit) continue;
      const slain = this.damageEnemy(e, dmg);
      e.vx = p.facing * 185;
      e.knock = 0.15;
      if (e.type === 'pigeon') e.vy = -115;
      this.hitStop = 0.032;
      if (slain) this.slayEnemy(e);
    }

    const bs = this.level.boss;
    if (bs && hx < bs.x + bs.w && hx + reachW > bs.x && hy < bs.y + bs.h && hy + reachH > bs.y) hitBoss(this, dmg);
  }

  // ------------------------------------------------------ Luftdruckgewehr
  shoot(dir) {
    const p = this.player;
    if (this.paused || !this.up.rifle || p.shootCd > 0) return false;
    if (this.ammo <= 0) {
      p.shootCd = 0.45;
      this.h.sound.empty();
      this.h.toast('Keine Munition! Beim Händler nachkaufen.', 1400);
      return false;
    }
    if (dir) p.facing = dir;
    const f = p.facing;
    this.ammo -= 1;
    p.shootCd = RIFLE.cooldown;
    p.shootTimer = 0.2;
    this.bullets.push({ x: p.x + p.w / 2 + f * 22, y: p.y + 20, w: 12, h: 6, vx: f * RIFLE.speed, life: RIFLE.range, dir: f });
    this.h.sound.shot();
    this.h.sparks(p.x + p.w / 2 + f * 28, p.y + 23, '#fde68a', 4);
    this.h.hud();
    return true;
  }

  updateBullets(dt) {
    const lv = this.level;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const q = this.bullets[i];
      q.x += q.vx * dt;
      q.life -= dt;
      let dead = q.life <= 0 || q.x < 0 || q.x > lv.worldW;
      const hit = (r) => q.x < r.x + r.w && q.x + q.w > r.x && q.y < r.y + r.h && q.y + q.h > r.y;
      if (!dead) {                                                // massive Hindernisse stoppen die Kugel
        for (const o of lv.obstacles) {
          if (o.oneWay || o.disabled || !hit(o)) continue;
          dead = true; this.h.sparks(q.x, q.y, '#cbd5e1', 4); break;
        }
      }
      if (!dead) {
        for (const e of lv.enemies) {
          if (!e.alive || !hit(e)) continue;
          const slain = this.damageEnemy(e, RIFLE.damage);
          e.vx = q.dir * 120; e.knock = 0.1;
          if (slain) this.slayEnemy(e);
          dead = true; break;
        }
      }
      const bs = lv.boss;
      if (!dead && bs && bs.state !== 'dormant' && bs.state !== 'dead' && !bs.truck && hit(bs)) {
        if (!hitBoss(this, RIFLE.damage)) this.h.sparks(q.x, q.y, '#cbd5e1', 4);     // Boss gerade unverwundbar
        dead = true;
      }
      if (dead) this.bullets.splice(i, 1);
    }
  }

  // ------------------------------------------------------------- Geld & Shop
  addMoney(n, x, y) {
    this.money += n;
    if (x !== undefined) this.h.money(x, y, n);
    this.h.hud();
  }

  /** Lässt n Euro-Münzen aus der Position (x,y) herausspringen (Boss-Beute oder Monster-Münze). */
  dropCoins(x, y, n, opts = {}) {
    const boss = Boolean(opts.boss);
    const spread = Math.min(70, 280 / Math.max(1, n));
    for (let i = 0; i < n; i++) {
      this.level.pickups.push({
        kind: 'coin', x, y, r: 11, taken: false, bob: 0, drop: true, rest: false, boss,
        vx: boss ? (i - (n - 1) / 2) * spread + (Math.random() - 0.5) * 40 : (Math.random() - 0.5) * 130,
        vy: boss ? -280 - Math.random() * 150 : -230 - Math.random() * 90,
        delay: boss ? 0.5 : 0.35
      });
    }
  }

  /** Ein Monster ist gestorben (egal durch wen): Ratte/Taube lassen 1 Münze herausspringen, Maus nichts. Gepanzert = gleiche Beute. */
  enemyDrop(e) {
    const n = ENEMY_COINS[e.type] || 0;
    if (n > 0) this.dropCoins(e.x + e.w * 0.5, e.y + e.h * 0.5, n);
  }

  /** Physik einer herausgesprungenen Münze: fällt, landet auf Boden/Hindernissen, bleibt im erreichbaren Bereich. */
  updateDroppedCoin(pk, dt) {
    const lv = this.level, G = lv.groundY - 12, R = 12;
    const prevY = pk.y;
    pk.vy += 900 * dt; pk.x += pk.vx * dt; pk.y += pk.vy * dt;

    // erreichbarer Bereich
    let minX = 20, maxX = lv.worldW - 40;
    const A = lv.arena;
    if (pk.boss && A) {                                    // Boss-Beute bleibt in der Arena (nicht im Turm, nicht am Tor)
      maxX = Math.min(A.right, lv.worldW - 50);
      for (const o of lv.obstacles) if (o.tower) maxX = Math.min(maxX, o.baseX - 30);
      if (!lv.goal.isPrincess) maxX = Math.min(maxX, lv.goal.x - 60);
      minX = A.x1 + 30;
    }
    if (pk.x < minX) { pk.x = minX; pk.vx = Math.abs(pk.vx) * 0.5; }
    else if (pk.x > maxX) { pk.x = maxX; pk.vx = -Math.abs(pk.vx) * 0.5; }

    // Hindernisse: von oben darauf landen, seitlich nicht hineinrutschen
    let floorY = G, floorOn = null;
    for (const o of lv.obstacles) {
      if (o.disabled) continue;
      const inX = pk.x > o.x - 4 && pk.x < o.x + o.w + 4;
      if (!inX) continue;
      if (pk.vy >= 0 && prevY + R <= o.y + 3 && pk.y + R >= o.y && o.y - R < floorY) { floorY = o.y - R; floorOn = o; }
      else if (!o.oneWay && pk.y + R > o.y + 3 && pk.y - R < o.y + o.h && floorOn !== o) {
        pk.x = pk.x - o.x < o.x + o.w - pk.x ? o.x - 14 : o.x + o.w + 14;      // aus dem Block herausschieben
        pk.vx *= 0.3;
      }
    }

    if (pk.y >= floorY) {
      pk.y = floorY;
      if (Math.abs(pk.vy) > 140) { pk.vy *= -0.4; pk.vx *= 0.6; }
      else {
        pk.rest = true; pk.vx = 0; pk.vy = 0; pk.on = floorOn;
        if (!floorOn) {                                    // nie über einer Grube liegen bleiben
          const onGround = lv.segments.some((sg) => pk.x >= sg.x1 + 10 && pk.x <= sg.x2 - 10);
          if (!onGround) {
            let best = pk.x, bd = Infinity;
            for (const sg of lv.segments) {
              const cx = Math.max(sg.x1 + 16, Math.min(sg.x2 - 16, pk.x));
              if (Math.abs(cx - pk.x) < bd) { bd = Math.abs(cx - pk.x); best = cx; }
            }
            pk.x = best;
          }
        }
      }
    }
  }

  /** Angebot des Händlers für den aktuellen Spielstand. */
  shopItems() {
    const items = [];
    const have = this.money;
    const mk = (id, extra) => {
      const base = SHOP[id];
      const it = { id, icon: base.icon, name: base.name, desc: base.desc, ...extra };
      it.status = it.status || (have < it.price ? 'poor' : 'ok');
      return it;
    };
    if (!this.up.rifle) items.push(mk('rifle', { price: SHOP.rifle.price }));
    else items.push(mk('ammo', { price: SHOP.ammo.price, status: this.ammo >= SHOP.ammo.max ? 'full' : undefined, info: `${this.ammo}/${SHOP.ammo.max}` }));
    for (const id of ['reach', 'dmg', 'shoes']) {
      const prices = SHOP[id].prices, lvl = this.up[id];
      items.push(mk(id, { price: prices[Math.min(lvl, prices.length - 1)], level: lvl, max: prices.length, status: lvl >= prices.length ? 'max' : undefined }));
    }
    return items;
  }

  buy(id) {
    const item = this.shopItems().find((i) => i.id === id);
    if (!item) return { ok: false, reason: 'unknown' };
    if (item.status === 'max' || item.status === 'full') return { ok: false, reason: item.status };
    if (this.money < item.price) return { ok: false, reason: 'poor' };
    this.money -= item.price;
    if (id === 'rifle') { this.up.rifle = 1; this.ammo += SHOP.rifle.ammo; }
    else if (id === 'ammo') this.ammo = Math.min(SHOP.ammo.max, this.ammo + SHOP.ammo.pack);
    else this.up[id] += 1;
    this.h.sound.cash();
    this.h.hud();
    return { ok: true, item };
  }

  /** Händler ansprechen (nur in seiner Nähe, nur nach dem Bosskampf). */
  tryOpenShop() {
    const sh = this.level && this.level.shop;
    if (!sh || !sh.active || this.paused) return false;
    if (!this.shopNear) { this.h.toast('Geh näher zum Händler.', 1400); return false; }
    this.h.shopOpen();
    return true;
  }

  damagePlayer(fromX, label) {
    const p = this.player;
    if (p.invuln > 0 || this.paused) return;

    // Geduckt (BLOCK) pariert Frontalangriffe
    const dir = Math.sign(fromX - (p.x + p.w * 0.5));
    if (p.crouching && (dir === p.facing || dir === 0)) {
      p.invuln = 0.45;
      p.vx = -p.facing * 135;
      this.h.sound.parry();
      this.h.sparks(p.x + p.w * 0.5 + p.facing * 14, p.y + 22, '#38bdf8', 8);
      this.h.toast('Pariert! Jetzt mit SCHWERT zuschlagen!', 1800);
      return;
    }

    const dead = this.loseHeart();
    p.invuln = 1.05;
    p.vx = (p.x + p.w * 0.5 >= fromX ? 1 : -1) * 195;
    p.vy = -220;
    p.onGround = false;
    this.shake = 0.2;
    this.h.sound.hurt();
    this.h.sparks(p.x + p.w * 0.5, p.y + p.h * 0.5, '#ef4444', 11);
    this.h.hud();

    if (dead) this.triggerGameOver();
  }

  // --------------------------------------------------------------- Update
  update(dt, nowSec) {
    if (this.paused) return;
    if (this.hitStop > 0) { this.hitStop = Math.max(0, this.hitStop - dt); return; }
    this.elapsed += dt;
    this.step(dt, nowSec);
  }

  step(dt, nowSec) {
    const lv = this.level;
    if (!lv) return;
    const grain = lv.grain;
    const input = getInput();
    const sound = this.h.sound;

    for (const obs of lv.obstacles) {
      const prevX = obs.x;
      if (obs.swayAmp > 0) obs.x = obs.baseX + Math.sin(nowSec * obs.swaySpeed) * obs.swayAmp;
      obs.dx = obs.x - prevX;
    }

    const p = this.player;
    if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
    if (p.slashTimer > 0) p.slashTimer = Math.max(0, p.slashTimer - dt);
    if (p.shootCd > 0) p.shootCd = Math.max(0, p.shootCd - dt);
    if (p.shootTimer > 0) p.shootTimer = Math.max(0, p.shootTimer - dt);
    if (p.slashCd > 0) p.slashCd = Math.max(0, p.slashCd - dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);

    if (input.attack) this.performSlash();
    if (input.shoot) this.shoot(0);

    const goLeft = input.left && !input.right;
    const goRight = input.right && !input.left;
    p.crouching = Boolean(input.down && p.onGround);

    const maxSpd = (p.crouching ? 105 : 235) * grain.speedMult;
    const accel = 1480 * grain.accelMult;

    if (goLeft) {
      p.vx = Math.max(-maxSpd, p.vx - accel * dt);
      p.facing = -1;
    } else if (goRight) {
      p.vx = Math.min(maxSpd, p.vx + accel * dt);
      p.facing = 1;
    } else {
      const decel = (p.onGround ? 1500 : 420) * grain.accelMult;
      if (Math.abs(p.vx) <= decel * dt) p.vx = 0;
      else p.vx -= Math.sign(p.vx) * decel * dt;
    }

    if (input.up && p.onGround) {
      p.vy = -500 * grain.jumpMult * (1 + SHOP.shoes.step * this.up.shoes);
      p.onGround = false;
      sound.jump();
      this.h.grain(p.x + p.w * 0.5, p.y + p.h, grain, 6, 65);
    }

    p.vy = Math.min(800, p.vy + 1240 * dt);
    const prevVy = p.vy;
    const wasGround = p.onGround;

    // Horizontal: alle Hindernisse sind massiv -> nie seitlich durchlaufen, nur überspringen
    p.x += p.vx * dt;
    const minX = this.fightLocked ? lv.arena.x1 + 6 : 10;   // im Boss-Kampf gibt es kein Zurück
    if (p.x < minX) { p.x = minX; p.vx = 0; }
    else if (p.x + p.w > lv.worldW - 10) { p.x = lv.worldW - 10 - p.w; p.vx = 0; }
    const wallX = resolveX(p, lv.obstacles, true);
    if ((wallX === 1 && p.vx > 0) || (wallX === -1 && p.vx < 0)) p.vx = 0;

    // Vertikal: von oben auf Hindernissen landen
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;
    const landedOn = resolveY(p, lv.obstacles, prevBottom, 5);
    if (landedOn) {
      p.onGround = true;
      if (landedOn.dx) p.x += landedOn.dx;
      if (!wasGround && prevVy > 150) {
        sound.land();
        this.h.grain(p.x + p.w * 0.5, p.y + p.h, grain, 5, 50);
      }
    }

    if (!p.onGround && p.vy >= 0) {
      for (const seg of lv.segments) {
        if (p.x + p.w - 4 >= seg.x1 && p.x + 4 <= seg.x2) {
          const newBottom = p.y + p.h;
          if (prevBottom <= seg.y + 18 && newBottom >= seg.y) {
            p.y = seg.y - p.h; p.vy = 0; p.onGround = true;
            if (p.x >= seg.x1 + 40 && p.x + p.w <= seg.x2 - 40) { p.safeX = p.x; p.safeY = p.y; }
            if (!wasGround && prevVy > 140) {
              sound.land();
              this.h.grain(p.x + p.w * 0.5, p.y + p.h, grain, 8, 85);
            }
            break;
          }
        }
      }
    }

    if (p.onGround && Math.abs(p.vx) > 22) {
      p.stride += dt * Math.abs(p.vx) * 0.055;
      p.stepCd -= dt;
      if (p.stepCd <= 0) {
        p.stepCd = p.crouching ? 0.34 : 0.22;
        sound.step();
        if (Math.random() < 0.7) this.h.grain(p.x + p.w * 0.5, p.y + p.h, grain, 2, 35);
      }
    } else {
      p.stride = 0;
    }

    // Grubensturz: kostet ein Herz, danach zurück an die letzte sichere Stelle
    if (p.y > lv.stageH + 35) {
      sound.hurt();
      const dead = this.loseHeart();
      this.h.hud();
      if (dead) { this.triggerGameOver(); return; }
      p.x = p.safeX; p.y = p.safeY; p.vx = 0; p.vy = 0; p.invuln = 1.5;
      this.h.toast('In den Getreideschacht gefallen — zurück zur letzten sicheren Stelle!');
    }

    // Pickups (fallende Boss-Münzen hüpfen erst auf dem Boden aus)
    for (const pk of lv.pickups) {
      if (pk.drop && pk.rest && pk.on && pk.on.disabled && !pk.taken) { pk.rest = false; pk.on = null; }   // Hindernis zerstört -> Münze fällt weiter
      if (pk.drop && !pk.rest && !pk.taken) this.updateDroppedCoin(pk, dt);
      if (pk.delay > 0) pk.delay -= dt;
      if (pk.taken || pk.delay > 0) continue;
      const dist = Math.hypot(p.x + p.w * 0.5 - pk.x, p.y + p.h * 0.5 - pk.y);
      if (dist < pk.r + 22) {
        pk.taken = true;
        if (pk.kind === 'heart') {
          sound.heart();
          this.addScore(300, pk.x, pk.y - 14);
          this.h.toast(this.heartMessage(this.gainHeart()), 2200);
        } else {
          sound.potion();
          this.addMoney(1, pk.x, pk.y - 14);                       // Münze = 1 Euro (keine Punkte mehr)
          this.h.grain(pk.x, pk.y, grain, 5, 60);
        }
        this.save();
        this.h.hud();
      }
    }

    // Händler in Reichweite?
    const sh = lv.shop;
    const near = Boolean(sh && sh.active && Math.abs(p.x + p.w * 0.5 - sh.x) < 95);
    if (near !== this.shopNear) { this.shopNear = near; this.h.shopNear(near); }

    this.updateBullets(dt);

    // Gegner
    for (const e of lv.enemies) {
      if (!e.alive) continue;
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);
      e.phase += dt * 10;
      if (e.knock > 0) e.knock -= dt;
      else e.vx = Math.sign(e.vx || 1) * e.speed;   // nach Rückstoß wieder Normaltempo

      if (e.type === 'pigeon') {
        e.swoopCd -= dt;
        if (!e.swooping && e.swoopCd <= 0) {
          e.swooping = true;
          e.swoopCd = 2.4 + Math.random() * 2.0;
        }
        if (e.swooping) {
          const diveY = Math.min(lv.groundY - 32, e.flyBaseY + 78);
          e.y += (diveY - e.y) * Math.min(1, dt * 4.5);
          if (Math.abs(e.y - diveY) < 6) e.swooping = false;
        } else {
          const hoverY = e.flyBaseY + Math.sin(nowSec * 3.5 + e.x * 0.02) * 13;
          e.y += (hoverY - e.y) * Math.min(1, dt * 6);
        }
        e.x += e.vx * dt;
        if (e.x <= e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
        else if (e.x + e.w >= e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
        // Tauben fliegen nicht durch massive Hindernisse: oben aufsetzen (Sturzflug endet) oder seitlich abprallen
        for (const o of lv.obstacles) {
          if (o.oneWay || o.disabled) continue;
          if (e.x < o.x + o.w && e.x + e.w > o.x && e.y < o.y + o.h && e.y + e.h > o.y) {
            if (e.y + e.h - o.y <= 22) { e.y = o.y - e.h; e.swooping = false; }
            else if (e.x + e.w / 2 < o.x + o.w / 2) { e.x = o.x - e.w; e.vx = -Math.abs(e.vx); }
            else { e.x = o.x + o.w; e.vx = Math.abs(e.vx); }
          }
        }
        e.facing = e.vx >= 0 ? 1 : -1;
      } else {
        // Bodengegner (Maus, Ratte): exakt dieselbe Kollision wie der Spieler.
        // Hindernisse sind massiv -> sie drehen um, statt hindurchzulaufen.
        e.x += e.vx * dt;
        if (e.x <= e.minX) { e.x = e.minX; e.vx = Math.abs(e.vx); }
        else if (e.x + e.w >= e.maxX) { e.x = e.maxX - e.w; e.vx = -Math.abs(e.vx); }
        const wall = resolveX(e, lv.obstacles, false);
        if (wall === 1) e.vx = -Math.abs(e.vx);
        else if (wall === -1) e.vx = Math.abs(e.vx);
        e.facing = e.vx >= 0 ? 1 : -1;

        e.vy = Math.min(680, e.vy + 1120 * dt);
        const ePrevBottom = e.y + e.h;
        e.y += e.vy * dt;

        const landedOn = resolveY(e, lv.obstacles, ePrevBottom, 0);
        let grounded = Boolean(landedOn);
        if (landedOn && landedOn.dx) e.x += landedOn.dx;
        if (!grounded && e.vy >= 0) {
          for (const seg of lv.segments) {
            if (e.x + e.w >= seg.x1 && e.x <= seg.x2) {
              if (ePrevBottom <= seg.y + 16 && e.y + e.h >= seg.y) {
                e.y = seg.y - e.h; e.vy = 0; grounded = true;
                break;
              }
            }
          }
        }
        if (e.y > lv.groundY + 30) {
          e.alive = false;
          this.addScore(75, e.x + e.w * 0.5, lv.groundY - 40);
          this.h.hud();
          continue;
        }
      }

      const pad = 4;
      const overlap =
        p.x + p.w - pad > e.x + pad && p.x + pad < e.x + e.w - pad &&
        p.y + p.h - pad > e.y + pad && p.y + pad < e.y + e.h - pad;

      if (overlap) {
        const stomp = p.vy > 40 && p.y + p.h - p.vy * dt <= e.y + 12;
        if (stomp) {
          const slain = this.damageEnemy(e, 1);
          p.vy = -335;
          if (slain) {
            e.alive = false;
            this.enemyDrop(e);
            this.addScore(e.minion ? 0 : 200, e.x + e.w * 0.5, e.y - 6);
            this.save();
            this.h.hud();
          }
        } else {
          this.damagePlayer(e.x + e.w * 0.5, e.label);
        }
      }
    }

    // Boss & Projektile
    if (lv.boss) updateBoss(this, dt, nowSec);
    updateProjectiles(this, dt);
    this.updateChef(dt);

    // Ziel / Prinzessin (bei Boss-Leveln erst nach dem Sieg offen)
    const g = lv.goal;
    const reached = !g.locked &&
      p.x + p.w > g.x - 6 && p.x < g.x + g.w + 6 &&
      p.y + p.h > g.y - 6 && p.y < g.y + g.h + 10;

    if (reached) {
      const bonus = Math.max(100, Math.floor(550 - this.elapsed * 2));
      const levelPoints = 500 + bonus;
      this.score += levelPoints;
      this.save();
      this.h.hud();

      this.run.cleared += 1;                       // Level geschafft (zählt für die Bestenliste)

      if (lv.levelNum >= MAX_LEVEL || g.isPrincess) {
        sound.victoryFanfare();
        this.paused = true;
        this.h.victory(this.score, { ...this.run });
      } else {
        sound.levelClear();
        const next = lv.levelNum + 1;
        this.loadLevel(next, true);                 // Herzen/Schilde werden mitgenommen, aber NICHT aufgefüllt
        this.h.points(this.player.x + this.player.w * 0.5, this.player.y - 20, levelPoints, true);
        this.h.toast(`Level ${next}/50 • Level geschafft: +${levelPoints} Pkt`, 3000);
      }
      return;
    }

    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
  }
}
