import { STAGE_H, GRAINS, hex } from '../config.js';
import { GameLogic } from '../logic.js';
import { SoundEngine } from '../audio.js';
import { bindKeyboard } from '../input.js';
import { PJ_FRAMES, PJ_ORIGIN, ENEMY_FRAMES, BOSS_TEX, TESLA_TEX, TRUCK_TEX, SHOP_TEX, PAD, palletTex, bigbagTex, trailerTex, cabTex } from '../textures.js';

const TAU = Math.PI * 2;

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    this.sound2 = new SoundEngine();
    this.uiPaused = false;
    this.world = [];          // alle Level-Objekte (werden beim Levelwechsel zerstört)
    this.parts = [];          // Partikel
    this.silos = [];
    this.camX = 0;
    this.projSprites = new Map();
    this.bulletSprites = new Map();
    this.dpr = this.registry.get('dpr') || 1;

    this.cameras.main.setBackgroundColor('#0b101a');
    this.bg = this.add.image(0, -10, 'bg_grad').setOrigin(0, 0).setDepth(-20);
    for (let i = 0; i < 14; i++) this.silos.push(this.add.image(0, 0, 'silo').setOrigin(0, 0).setDepth(-15));

    this.fx = this.add.graphics().setDepth(40);   // Schwerthiebe

    const hooks = {
      sound: this.sound2,
      toast: (m, ms) => this.game.events.emit('toast', m, ms),
      hud: () => this.emitHud(),
      sparks: (x, y, color, n) => this.sparks(x, y, color, n),
      grain: (x, y, g, n, spread) => this.grainBurst(x, y, g, n, spread),
      levelLoaded: () => this.buildWorld(),
      points: (x, y, n, big) => this.pointsPopup(x, y, n, big),
      money: (x, y, n) => this.moneyPopup(x, y, n),
      shopAppear: (sh) => this.shopAppearFx(sh),
      shopNear: (near) => this.game.events.emit('shop:near', near),
      shopOpen: () => this.game.events.emit('shop:open', this.shopPayload()),
      boss: (d) => this.game.events.emit('boss', d),
      view: () => ({ l: this.camX, r: this.camX + (this.viewW || 1100) }),
      chef: (d) => this.game.events.emit('chef', d),
      structureDestroyed: (o) => this.destroyStructure(o),
      armorBreak: (e) => this.armorBreakFx(e),
      victory: (score, run) => this.game.events.emit('victory', score, run),
      gameOver: (score, level, run) => this.game.events.emit('gameover', score, level, run)
    };
    this.logic = new GameLogic(hooks);

    // Spieler-Sprite
    this.playerSprite = this.add.image(0, 0, 'pj_idle_0').setDepth(20)
      .setOrigin(PJ_ORIGIN.x / PJ_ORIGIN.w, PJ_ORIGIN.y / PJ_ORIGIN.h);

    this.rifleSprite = this.add.image(0, 0, 'rifle').setDepth(21).setOrigin(0.15, 0.5).setVisible(false);

    // Brücke zur UI
    const ev = this.game.events;
    ev.on('ui:ready', () => { this.emitHud(); });
    ev.on('ui:modal', (open) => { this.uiPaused = open; });
    ev.on('ui:reset', () => this.logic.restartLevel());
    ev.on('ui:level', (n) => this.logic.startRun(n));
    ev.on('ui:again', () => this.logic.startRun(1));
    ev.on('ui:act', (a) => { if (a === 'attack') this.logic.performSlash(); else this.logic.shoot(0); });
    ev.on('ui:shopReq', () => this.logic.tryOpenShop());
    ev.on('ui:buy', (id) => {
      const result = this.logic.buy(id);
      this.game.events.emit('shop:state', { ...this.shopPayload(), result });
    });
    ev.on('ui:sound', () => this.sound2.toggle());
    ev.on('ui:unlock', () => this.sound2.unlock());

    bindKeyboard({
      onAttack: () => this.logic.performSlash(),
      onReset: () => this.logic.restartLevel(),
      onInteract: () => this.logic.tryOpenShop(),
      onUnlock: () => this.sound2.unlock()
    });

    // Mausklick / Tipp irgendwo auf den Bildschirm = Schwertschlag (gedrückt halten = Dauerangriff).
    // Klicks auf Steuer-Buttons, HUD-Buttons und Menüs zählen nicht.
    this.heldAttack = new Set();
    this.input.mouse && this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', (p) => {
      if (this.uiPaused) return;
      const ui = this.scene.get('UI');
      if (ui && ui.isOverUI && ui.isOverUI(p.x / this.dpr, p.y / this.dpr)) return;
      this.sound2.unlock();
      const L = this.logic, lv = L.level, pl = L.player;
      const wp = this.cameras.main.getWorldPoint(p.x, p.y);
      const sh = lv && lv.shop;
      if (sh && sh.active && Math.abs(wp.x - sh.x) < 80 && wp.y > lv.groundY - 150 && wp.y < lv.groundY + 6) {   // Händler anklicken
        L.tryOpenShop();
        return;
      }
      if (p.rightButtonDown && p.rightButtonDown()) {                          // Rechtsklick: Luftdruckgewehr zur Klickseite
        L.shoot(wp.x < pl.x + pl.w / 2 ? -1 : 1);
        return;
      }
      this.heldAttack.add(p.id);
      L.performSlash();
    });
    this.input.on('pointerup', (p) => this.heldAttack.delete(p.id));
    this.input.on('pointerupoutside', (p) => this.heldAttack.delete(p.id));
    this.input.on('gameout', () => this.heldAttack.clear());

    this.scene.launch('UI');
    this.logic.loadLevel(1, false);
  }

  shopPayload() {
    const l = this.logic;
    return { money: l.money, ammo: l.ammo, up: { ...l.up }, items: l.shopItems() };
  }

  emitHud() {
    const l = this.logic, p = l.player;
    this.game.events.emit('hud', {
      hp: p.hp, maxHp: p.maxHp, shield: p.shield, level: l.levelNum,
      grain: l.level ? l.level.grain.name : '', score: Math.floor(l.score),
      money: l.money, ammo: l.ammo, up: { ...l.up }
    });
  }

  // ----------------------------------------------------------- Level-Aufbau
  buildWorld() {
    for (const o of this.world) o.destroy();
    this.world = [];
    for (const pt of this.parts) pt.s.destroy();
    this.parts = [];
    for (const sp of this.projSprites.values()) sp.destroy();
    this.projSprites.clear();
    this.barrier = null;
    if (this.teslaSprite) { this.teslaSprite.destroy(); this.teslaSprite = null; }
    if (this.bossTruck) { this.bossTruck.destroy(); this.bossTruck = null; }
    for (const sp of this.bulletSprites.values()) sp.destroy();
    this.bulletSprites.clear();

    const lv = this.logic.level;
    const gi = GRAINS.indexOf(lv.grain);
    const add = (o) => { this.world.push(o); return o; };

    // Boden-Segmente als Tile-Sprites
    for (const seg of lv.segments) {
      add(this.add.tileSprite(seg.x1, seg.y - 6, seg.x2 - seg.x1, STAGE_H - seg.y + 6, `ground_${gi}`)
        .setOrigin(0, 0).setDepth(10));
    }

    // Hindernisse
    for (const obs of lv.obstacles) {
      let t;
      if (obs.kind === 'pallet') t = palletTex(this, obs.w, obs.h);
      else if (obs.kind === 'bigbag') t = bigbagTex(this, obs.w, obs.h, obs.color || '#f8fafc');
      else if (obs.part === 'trailer') t = trailerTex(this, obs.w, obs.h);
      else t = cabTex(this, obs.w, obs.h, obs.cabColor || '#dc2626');
      obs.offY = t.offY;
      obs.sprite = add(this.add.image(obs.x - PAD, obs.y - PAD - t.offY, t.key).setOrigin(0, 0).setDepth(5));
      if (obs.kind === 'bigbag' && obs.hanging) {
        obs.rope = add(this.add.image(obs.x + obs.w / 2, 0, 'rope').setOrigin(0.5, 0).setDepth(4));
        obs.rope.setDisplaySize(2.5, Math.max(1, obs.y - 6));
      }
    }

    // Ziel
    const g = lv.goal;
    if (g.isPrincess) {
      g.sprite = add(this.add.image(g.x + g.w / 2 - 45, g.y + g.h - 108, 'princess').setOrigin(0, 0).setDepth(6));
    } else {
      g.sprite = add(this.add.image(g.x - 6, g.y - 20, 'goal_gate').setOrigin(0, 0).setDepth(6));
    }

    // Sammelobjekte
    for (const pk of lv.pickups) {
      pk.sprite = add(this.add.image(pk.x, pk.y, pk.kind).setDepth(8));
    }

    // Gegner
    for (const e of lv.enemies) {
      e.sprite = add(this.add.image(0, 0, `${e.type}_0`).setDepth(15));
    }

    // Händlerstand (erscheint nach dem Bosskampf)
    if (lv.shop) {
      const sh = lv.shop, zoom = this.cameras.main.zoom || 1;
      sh.sprite = add(this.add.image(sh.x, lv.groundY, 'shop').setOrigin(0.5, SHOP_TEX.groundY / SHOP_TEX.h).setDepth(4).setVisible(false));
      sh.bubble = add(this.add.text(sh.x, lv.groundY - 150, '🛒 Händler', {
        fontFamily: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif", fontSize: '16px', fontStyle: 'bold',
        color: '#fde68a', stroke: '#1c1002', strokeThickness: 4
      }).setOrigin(0.5, 1).setDepth(61).setResolution(Math.max(1, zoom)).setVisible(false));
    }

    // Boss-Arena: Boss-Sprite (erst sichtbar, wenn der Kampf beginnt) + Absperrung links
    if (lv.boss) {
      const bs = lv.boss;
      bs.sprite = add(this.add.image(0, 0, `boss${bs.tier}_walk_0`).setDepth(16)
        .setOrigin(BOSS_TEX.ox / BOSS_TEX.w, BOSS_TEX.oy / BOSS_TEX.h).setVisible(false));
      this.barrier = add(this.add.tileSprite(lv.arena.x1 - 4, 0, 8, lv.groundY, 'barrier')
        .setOrigin(0, 0).setDepth(12).setVisible(false));
    }

    this.camX = 0;
  }

  // ------------------------------------------- Zerstörung & Rüstungsbruch
  destroyStructure(o) {
    if (o.sprite) o.sprite.setVisible(false);
    if (o.rope) o.rope.setVisible(false);
    const cols = o.kind === 'pallet' ? ['#d99b52', '#8f5824', '#5c3712']
      : o.kind === 'bigbag' ? [o.color || '#f8fafc', '#f59e0b', '#94a3b8']
      : o.part === 'cab' ? [o.cabColor || '#dc2626', '#bae6fd', '#0f172a']
      : ['#e2e8f0', '#94a3b8', '#475569'];
    const n = Math.min(26, 10 + Math.floor((o.w * o.h) / 350));
    for (let i = 0; i < n; i++) {
      this.spawnPart(o.x + Math.random() * o.w, o.y + Math.random() * o.h,
        -250 - Math.random() * 700, -150 - Math.random() * 380, 2.5 + Math.random() * 4,
        hex(cols[i % cols.length]), 0.7 + Math.random() * 0.5, 900);
    }
  }

  armorBreakFx(e) {
    const cols = ['#e2e8f0', '#94a3b8', '#fbbf24'];
    for (let i = 0; i < 9; i++) {
      this.spawnPart(e.x + e.w * 0.5, e.y + e.h * 0.4, (Math.random() - 0.5) * 320, -120 - Math.random() * 200,
        2 + Math.random() * 2.5, hex(cols[i % 3]), 0.55, 700);
    }
  }

  // ---------------------------------------------------------- Punkte-Popup
  pointsPopup(x, y, n, big = false) {
    const zoom = this.cameras.main.zoom || 1;
    const t = this.add.text(x + (Math.random() - 0.5) * 10, y, `+${n}`, {
      fontFamily: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif",
      fontSize: big ? '26px' : '18px',
      fontStyle: 'bold',
      color: big ? '#fde68a' : '#fde047',
      stroke: '#1c1002',
      strokeThickness: big ? 5 : 4
    }).setOrigin(0.5, 1).setDepth(60).setResolution(Math.max(1, zoom)).setScale(0.6);
    this.tweens.add({ targets: t, scale: 1, duration: 120, ease: 'Back.Out' });
    this.tweens.add({
      targets: t, y: y - (big ? 70 : 46), alpha: 0,
      delay: big ? 700 : 380, duration: big ? 800 : 620, ease: 'Sine.In',
      onComplete: () => t.destroy()
    });
  }

  moneyPopup(x, y, n) {
    const zoom = this.cameras.main.zoom || 1;
    const t = this.add.text(x + (Math.random() - 0.5) * 8, y, `+${n} €`, {
      fontFamily: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif", fontSize: '17px', fontStyle: 'bold',
      color: '#86efac', stroke: '#052e16', strokeThickness: 4
    }).setOrigin(0.5, 1).setDepth(60).setResolution(Math.max(1, zoom)).setScale(0.6);
    this.tweens.add({ targets: t, scale: 1, duration: 120, ease: 'Back.Out' });
    this.tweens.add({ targets: t, y: y - 42, alpha: 0, delay: 350, duration: 600, ease: 'Sine.In', onComplete: () => t.destroy() });
  }

  shopAppearFx(sh) {
    const lv = this.logic.level;
    this.sparks(sh.x, lv.groundY - 60, '#fde047', 16);
    if (sh.sprite) {
      sh.sprite.setScale(0.3);
      this.tweens.add({ targets: sh.sprite, scaleX: 1, scaleY: 1, duration: 380, ease: 'Back.Out' });
    }
  }

  // -------------------------------------------------------------- Partikel
  spawnPart(x, y, vx, vy, r, color, life, grav) {
    if (this.parts.length > 260) return;
    const s = this.add.image(x, y, 'dot').setDepth(45).setTint(color).setScale(r / 4);
    this.parts.push({ s, vx, vy, life, maxLife: life, grav });
  }

  grainBurst(x, y, grain, count = 7, spread = 80) {
    for (let i = 0; i < count; i++) {
      this.spawnPart(x, y, (Math.random() - 0.5) * spread * 2, -30 - Math.random() * 95,
        2.2 + Math.random() * 2.5, hex(i % 2 === 0 ? grain.kernel : grain.top), 0.32 + Math.random() * 0.25, 440);
    }
  }

  sparks(x, y, color = '#fde047', count = 9) {
    for (let i = 0; i < count; i++) {
      const a = (TAU * i) / count + Math.random() * 0.35;
      const sp = 60 + Math.random() * 140;
      this.spawnPart(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 20,
        2.3 + Math.random() * 2.3, hex(color), 0.22 + Math.random() * 0.18, 280);
    }
  }

  // ----------------------------------------------------------------- Update
  update(time, delta) {
    const dt = Math.min(0.05, Math.max(0.001, delta / 1000));
    const now = time / 1000;
    const L = this.logic;

    if (this.uiPaused) this.heldAttack.clear();
    else if (this.heldAttack.size) L.performSlash();   // Maustaste gehalten
    if (!this.uiPaused) L.update(dt, now);
    this.syncViews(dt, now);
    this.updateCamera(now);
    this.updateParts(dt);
    this.drawSlashes();
  }

  syncViews(dt, now) {
    const L = this.logic, lv = L.level, p = L.player;
    if (!lv) return;

    // Hindernisse (schwingende Big Bags)
    for (const o of lv.obstacles) {
      if (o.swayAmp > 0) {
        o.sprite.x = o.x - PAD;
        if (o.rope) o.rope.x = o.x + o.w / 2;
      }
    }

    // Spieler
    const ps = this.playerSprite;
    let key;
    if (p.slashTimer > 0) key = `pj_slash_${Math.floor(now * 30) % PJ_FRAMES.slash}`;
    else if (p.crouching) key = `pj_crouch_${Math.floor(now * 6) % PJ_FRAMES.crouch}`;
    else if (p.onGround && Math.abs(p.vx) > 22) {
      key = `pj_run_${Math.floor(((p.stride % TAU) / TAU) * PJ_FRAMES.run) % PJ_FRAMES.run}`;
    } else key = `pj_idle_${Math.floor(now * 8) % PJ_FRAMES.idle}`;
    if (ps.texture.key !== key) ps.setTexture(key);
    ps.setPosition(p.x + p.w * 0.5, p.y);
    ps.setFlipX(p.facing === -1);
    ps.setVisible(!(p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0));

    // Pickups
    for (const pk of lv.pickups) {
      if (!pk.sprite && !pk.taken) { pk.sprite = this.add.image(pk.x, pk.y, pk.kind).setDepth(8); this.world.push(pk.sprite); }   // Boss-Münzen
      if (!pk.sprite) continue;
      if (pk.taken) { pk.sprite.setVisible(false); continue; }
      pk.sprite.x = pk.x;
      pk.sprite.y = pk.y + (pk.drop && !pk.rest ? 0 : Math.sin(now * 4 + pk.bob) * 4);
    }

    // Händler: sichtbar sobald der Boss besiegt ist
    const shop = lv.shop;
    if (shop && shop.sprite) {
      shop.sprite.setVisible(shop.active);
      if (shop.bubble) { shop.bubble.setVisible(shop.active); shop.bubble.y = lv.groundY - 150 + Math.sin(now * 3) * 3; }
    }

    // Luftdruckgewehr: Overlay am Spieler beim Schuss + Kugeln
    const rs = this.rifleSprite;
    if (p.shootTimer > 0) {
      rs.setVisible(true).setFlipX(p.facing === -1).setPosition(p.x + p.w / 2 + p.facing * 8, p.y + 24 + (p.crouching ? 10 : 0));
    } else rs.setVisible(false);
    for (const q of L.bullets) {
      let sp = this.bulletSprites.get(q);
      if (!sp) { sp = this.add.image(0, 0, 'proj_pellet').setDepth(18).setFlipX(q.dir < 0); this.bulletSprites.set(q, sp); }
      sp.setPosition(q.x + (q.dir > 0 ? 3 : 9), q.y + 3);
    }
    for (const [q, sp] of this.bulletSprites) {
      if (!L.bullets.includes(q)) { sp.destroy(); this.bulletSprites.delete(q); }
    }

    // Ziel pulsiert
    const gs = lv.goal.sprite;
    if (gs) {
      if (lv.goal.locked) gs.setAlpha(lv.goal.isPrincess ? 0 : 0.22);     // Tor gesperrt bis der Boss besiegt ist
      else gs.setAlpha(0.8 + Math.sin(now * 4.5) * 0.2);
    }

    // Turm in Level 50 erscheint erst nach Arni
    for (const o of lv.obstacles) {
      if (!o.tower) continue;
      o.sprite.setVisible(!o.disabled);
      if (o.rope) o.rope.setVisible(!o.disabled);
    }

    // Boss
    const bs = lv.boss;
    if (bs && bs.sprite) {
      const sp = bs.sprite;
      if (bs.state === 'dormant' || bs.state === 'dead' || bs.truck) sp.setVisible(false);      // im LKW: nur der LKW ist zu sehen
      else {
        sp.setVisible(true);
        const key = bs.pose === 'walk'
          ? `boss${bs.tier}_walk_${bs.moving ? Math.floor(bs.anim * 8) % 4 : 0}`
          : `boss${bs.tier}_${bs.pose}_0`;
        if (sp.texture.key !== key) sp.setTexture(key);
        sp.setPosition(bs.x + bs.w / 2, bs.y + bs.h);
        sp.setFlipX(bs.facing === -1);
        if (bs.flash > 0) sp.setTintFill(0xffffff);
        else if (bs.state === 'windup') sp.setTint(Math.floor(now * 14) % 2 ? 0xff7070 : 0xffffff);
        else if (bs.enraged) sp.setTint(0xffb4b4);
        else sp.clearTint();
        sp.setAlpha(bs.state === 'dying' ? 0.5 + 0.5 * Math.abs(Math.sin(now * 20)) : 1);
      }
    }
    // Husos LKW (nur während des LKW-Angriffs)
    if (bs && bs.truck) {
      const tr = bs.truck;
      if (!this.bossTruck) this.bossTruck = this.add.image(0, 0, 'huso_truck_r').setOrigin(0, 0).setDepth(16);
      const key = tr.dir > 0 ? 'huso_truck_r' : 'huso_truck_l';
      if (this.bossTruck.texture.key !== key) this.bossTruck.setTexture(key);
      const shake = bs.state === 'truckRev' ? (Math.random() - 0.5) * 2.6 : bs.state === 'truckCrash' ? (Math.random() - 0.5) * 5 : 0;
      this.bossTruck.setPosition(tr.x - TRUCK_TEX.offX, lv.groundY - TRUCK_TEX.offY + shake);
      if (bs.state === 'truckRev') this.bossTruck.setTint(Math.floor(now * 16) % 2 ? 0xfffbe6 : 0xffffff);   // Lichthupe (dezent, LKW bleibt weiß)
      else this.bossTruck.clearTint();
    } else if (this.bossTruck) {
      this.bossTruck.destroy(); this.bossTruck = null;
    }
    if (this.barrier) this.barrier.setVisible(L.fightLocked);

    // Tesla ("Da Chef kummt!")
    const T = L.tesla;
    if (T) {
      if (!this.teslaSprite) this.teslaSprite = this.add.image(0, 0, 'tesla').setOrigin(0, 0).setDepth(30);
      this.teslaSprite.setPosition(T.x - TESLA_TEX.offX, T.y - TESLA_TEX.offY);
      for (let i = 0; i < 2; i++) {                                     // Staub & Funken hinter dem Wagen
        this.spawnPart(T.x + T.w + 4, lv.groundY - 4 - Math.random() * 14, 200 + Math.random() * 380, -30 - Math.random() * 110,
          2 + Math.random() * 3, Math.random() < 0.3 ? 0xfde047 : hex(lv.grain.kernel), 0.45, 260);
      }
    } else if (this.teslaSprite) {
      this.teslaSprite.destroy(); this.teslaSprite = null;
    }

    // Projektile (Säcke & Schockwellen)
    for (const q of L.projectiles) {
      let sp = this.projSprites.get(q);
      if (!sp) {
        sp = this.add.image(0, 0, q.kind === 'sack' ? 'proj_sack' : q.kind === 'tire' ? 'proj_tire' : 'proj_wave').setDepth(17);
        if (q.kind === 'wave') sp.setOrigin(0.5, 1).setFlipX(q.vx < 0);
        this.projSprites.set(q, sp);
      }
      if (q.kind === 'sack') { sp.setPosition(q.x + q.w / 2, q.y + q.h / 2); sp.rotation += dt * 9; }
      else if (q.kind === 'tire') { sp.setPosition(q.x + q.w / 2, q.y + q.h / 2); sp.rotation += (q.vx * dt) / 17; }   // rollt
      else sp.setPosition(q.x + q.w / 2, q.y + q.h + 2);
    }
    for (const [q, sp] of this.projSprites) {
      if (!L.projectiles.includes(q)) { sp.destroy(); this.projSprites.delete(q); }
    }

    // Gegner
    for (const e of lv.enemies) {
      let s = e.sprite;
      if (!s && e.alive) {                       // vom Boss gerufene Mäuse
        s = e.sprite = this.add.image(0, 0, `${e.type}_0`).setDepth(15);
        this.world.push(s);
      }
      if (!s) continue;
      if (!e.alive) { s.setVisible(false); continue; }
      const mult = e.type === 'pigeon' ? 1.8 : e.type === 'mouse' ? 1.4 : 1;
      const idx = Math.floor((((e.phase * mult) % TAU + TAU) % TAU) / TAU * ENEMY_FRAMES) % ENEMY_FRAMES;
      const armored = e.armorTier > 0 && e.hp > e.baseHp;          // Rüstung sichtbar, solange hp > Ursprungs-HP
      const key2 = armored ? `${e.type}_a${e.armorTier}_${idx}` : `${e.type}_${idx}`;
      if (s.texture.key !== key2) s.setTexture(key2);
      s.setPosition(e.x + e.w * 0.5, e.y + e.h * 0.5);
      s.setFlipX(e.facing === -1);
      if (e.flash > 0) s.setTintFill(0xffffff); else s.clearTint();
    }
  }

  updateCamera(now) {
    const cam = this.cameras.main;
    const W = this.scale.width, H = this.scale.height;
    const zoom = H / STAGE_H;
    const viewW = W / zoom;
    this.viewW = viewW;
    const L = this.logic, lv = L.level, p = L.player;
    if (!lv) return;

    // Im Boss-Kampf bleibt die Kamera in der Arena. Ist die Arena schmaler als das Bild,
    // liegt sie am rechten Weltende an (nie ins Leere schauen).
    const maxCam = Math.max(0, lv.worldW - viewW);
    const minCam = Math.min(L.fightLocked ? lv.arena.x1 : 0, maxCam);
    const target = Math.max(minCam, Math.min(maxCam, p.x + p.w * 0.5 - viewW * 0.36));
    this.camX += (target - this.camX) * 0.14;

    let sx = 0, sy = 0;
    if (L.shake > 0) { sx = (Math.random() - 0.5) * 9; sy = (Math.random() - 0.5) * 9; }

    cam.setZoom(zoom);
    cam.setScroll(this.camX + sx - (W / 2) * (1 - 1 / zoom), sy - (H / 2) * (1 - 1 / zoom));

    // Hintergrund + Parallax-Silos folgen der Kamera
    this.bg.setPosition(this.camX + sx - 20, -10 + sy);
    this.bg.setDisplaySize(viewW + 40, STAGE_H + 20);

    const gap = 230, off = this.camX * 0.22;
    const first = Math.floor(off / gap) - 1;
    for (let i = 0; i < this.silos.length; i++) {
      const sxp = (first + i) * gap - off;
      this.silos[i].setPosition(this.camX + sxp - 7, 78 - 36);
      this.silos[i].setVisible(sxp < viewW + 20);
    }
  }

  updateParts(dt) {
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const pt = this.parts[i];
      pt.life -= dt;
      if (pt.life <= 0) { pt.s.destroy(); this.parts.splice(i, 1); continue; }
      pt.vy += pt.grav * dt;
      pt.s.x += pt.vx * dt;
      pt.s.y += pt.vy * dt;
      pt.s.setAlpha(Math.max(0, pt.life / pt.maxLife));
    }
  }

  drawSlashes() {
    const g = this.fx;
    g.clear();
    for (const sl of this.logic.slashes) {
      g.lineStyle(4, 0xfef08a, sl.life / sl.maxLife);
      g.beginPath();
      const R = 27 * ((sl.reach || 54) / 54);                       // größerer Bogen bei Reichweiten-Upgrade
      if (sl.facing === 1) g.arc(sl.x - 10, sl.y, R, -0.7, 0.7);
      else g.arc(sl.x + 10, sl.y, R, Math.PI - 0.7, Math.PI + 0.7);
      g.strokePath();
    }
  }
}
