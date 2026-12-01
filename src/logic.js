// Spiellogik OHNE Phaser-Abhängigkeit: Physik, Kampf, Gegner-KI, Fortschritt.
// Das Rendering (scenes/GameScene.js) liest nur den Zustand und setzt Sprites.
import { MAX_LEVEL } from './config.js';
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
    this.h = hooks;
    const sv = loadSave();
    this.maxUnlocked = sv.maxUnlocked;
    this.score = 0;                          // Punkte zählen pro Run (Start bei 0)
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
      invuln: 0.35, slashTimer: 0, slashCd: 0,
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
    this.start = { hp, shield, score: this.score };
    this.save();
    this.h.levelLoaded();
    this.h.hud();
    if (lv === MAX_LEVEL) this.h.toast('LEVEL 50: Erklimme den Speicher-Turm und befreie die Prinzessin!', 5000);
    else this.h.toast(`Level ${lv}/50 • Boden: ${this.level.grain.name}`);
  }

  // ---------------------------------------------------------------- Kampf
  performSlash() {
    const p = this.player;
    if (this.paused || p.slashCd > 0) return;
    p.slashTimer = 0.17;
    p.slashCd = 0.3;
    this.h.sound.slash();

    const reachW = 54, reachH = 44;
    const hx = p.facing === 1 ? p.x + p.w - 4 : p.x - reachW + 4;
    const hy = p.y + 4;
    this.slashes.push({
      x: p.facing === 1 ? p.x + p.w + 8 : p.x - 8,
      y: p.y + p.h * 0.44, facing: p.facing, life: 0.15, maxLife: 0.15
    });

    for (const e of this.level.enemies) {
      if (!e.alive) continue;
      const hit = hx < e.x + e.w && hx + reachW > e.x && hy < e.y + e.h && hy + reachH > e.y;
      if (!hit) continue;
      e.hp -= 1;
      e.flash = 0.16;
      e.vx = p.facing * 185;
      e.knock = 0.15;
      if (e.type === 'pigeon') e.vy = -115;
      this.hitStop = 0.032;
      this.h.sound.hitEnemy(e.type);
      this.h.sparks(e.x + e.w * 0.5, e.y + e.h * 0.5, '#fde047', 9);
      if (e.hp <= 0) {
        e.alive = false;
        this.addScore(e.minion ? 0 : e.type === 'rat' ? 250 : e.type === 'pigeon' ? 180 : 120, e.x + e.w * 0.5, e.y - 6);
        this.save();
        this.h.hud();
        this.h.sparks(e.x + e.w * 0.5, e.y + e.h * 0.5, '#fb923c', 12);
      }
    }

    const bs = this.level.boss;
    if (bs && hx < bs.x + bs.w && hx + reachW > bs.x && hy < bs.y + bs.h && hy + reachH > bs.y) hitBoss(this, 1);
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
    if (p.slashCd > 0) p.slashCd = Math.max(0, p.slashCd - dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt);

    if (input.attack) this.performSlash();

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
      p.vy = -500 * grain.jumpMult;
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

    // Pickups
    for (const pk of lv.pickups) {
      if (pk.taken) continue;
      const dist = Math.hypot(p.x + p.w * 0.5 - pk.x, p.y + p.h * 0.5 - pk.y);
      if (dist < pk.r + 22) {
        pk.taken = true;
        if (pk.kind === 'heart') {
          sound.heart();
          this.addScore(300, pk.x, pk.y - 14);
          this.h.toast(this.heartMessage(this.gainHeart()), 2200);
        } else {
          sound.potion();
          this.addScore(150, pk.x, pk.y - 14);
          this.h.grain(pk.x, pk.y, grain, 5, 60);
        }
        this.save();
        this.h.hud();
      }
    }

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
          e.hp -= 1;
          e.flash = 0.16;
          p.vy = -335;
          sound.hitEnemy(e.type);
          this.h.sparks(e.x + e.w * 0.5, e.y, '#fde047', 8);
          if (e.hp <= 0) {
            e.alive = false;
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
