import { touch } from '../input.js';
import { MAX_LEVEL, getGrainForLevel } from '../config.js';
import { isConfigured } from '../leaderboard.js';

const FONT = "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";

export class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    this.dpr = this.registry.get('dpr') || 1;
    this.hud = { hp: 5, maxHp: 5, shield: 0, level: 1, grain: '', score: 0 };
    this.pressed = new Map();      // pointerId -> Aktion
    this.modal = null;
    this.muted = false;
    this.input.addPointer(3);      // Multi-Touch: bis zu 5 Finger gleichzeitig

    this.gfx = this.add.graphics().setDepth(0);
    this.tHearts = this.txt('', 15, '#fb7185');
    this.tShield = this.txt('', 15, '#38bdf8');
    this.bossData = null;
    this.bossShown = 0;
    this.chefUntil = 0;
    this.chefGfx = this.add.graphics().setDepth(1);
    this.tChef = this.txt('⚠ Da Chef kummt! ⚠', 34, '#fef08a', { stroke: '#7f1d1d', strokeThickness: 7 }).setOrigin(0.5, 0.5).setDepth(6).setVisible(false);
    this.tBossName = this.txt('', 13, '#fde68a', { stroke: '#1c1002', strokeThickness: 3 }).setOrigin(0.5, 0).setDepth(2).setVisible(false);
    this.tLevel = this.txt('', 13, '#fcd34d');
    this.tScore = this.txt('', 12, '#6ee7b7');
    this.tMoney = this.txt('', 12, '#fde68a');
    this.shopNear = false;
    this.shopActive = false;
    this.toast = this.txt('', 13, '#fde68a', { backgroundColor: 'rgba(2,6,23,0.82)', padding: { x: 12, y: 5 } })
      .setOrigin(0.5, 0).setAlpha(0).setDepth(5);

    // Obere Buttons (rechts)
    this.topBtns = [
      ...(isConfigured() ? [{ id: 'board', label: '🏆', color: '#fcd34d' }] : []),
      { id: 'levels', label: 'LEVEL 1–50', color: '#fcd34d' },
      { id: 'reset', label: '↻', color: '#e2e8f0' },
      { id: 'sound', label: '🔊', color: '#e2e8f0' },
      ...(this.scale.fullscreen.available ? [{ id: 'full', label: '⛶', color: '#7dd3fc' }] : [])
    ];
    for (const b of this.topBtns) {
      b.text = this.txt(b.label, 12, b.color).setOrigin(0.5).setDepth(2);
      b.zone = this.add.zone(0, 0, 10, 10).setInteractive().setDepth(3);
      b.zone.on('pointerdown', () => { this.game.events.emit('ui:unlock'); this.onTop(b.id, b); });
    }

    // Steuer-Buttons (Daumen-Zonen)
    this.ctl = [
      { act: 'left', label: '◀', sub: 'LINKS', round: false, fill: 0x0f172a, stroke: 0x64748b, tc: '#ffffff' },
      { act: 'right', label: '▶', sub: 'RECHTS', round: false, fill: 0x0f172a, stroke: 0x64748b, tc: '#ffffff' },
      { act: 'down', label: '▼', sub: 'BLOCK', round: false, fill: 0x0f172a, stroke: 0xf59e0b, tc: '#fcd34d' },
      { act: 'attack', label: '⚔️', sub: 'SCHWERT', round: true, fill: 0xf59e0b, stroke: 0xfde68a, tc: '#0f172a' },
      { act: 'up', label: '▲', sub: 'SPRUNG', round: true, fill: 0x2563eb, stroke: 0xbae6fd, tc: '#ffffff' },
      { act: 'shoot', label: '🔫', sub: 'SCHUSS', round: true, fill: 0x0f766e, stroke: 0x5eead4, tc: '#ffffff', visible: false }
    ];
    for (const b of this.ctl) {
      b.text = this.txt(b.label, 24, b.tc).setOrigin(0.5).setDepth(2);
      b.subText = this.txt(b.sub, 9, b.tc).setOrigin(0.5).setDepth(2);
      b.zone = this.add.zone(0, 0, 10, 10).setInteractive().setDepth(3);
      if (b.visible === false) { b.text.setVisible(false); b.subText.setVisible(false); b.zone.input.enabled = false; }
      b.zone.on('pointerdown', (p) => {
        this.game.events.emit('ui:unlock');
        this.pressed.set(p.id, b.act);
        this.syncTouch();
        if (b.act === 'attack' || b.act === 'shoot') this.game.events.emit('ui:act', b.act);   // sofort auslösen (auch bei kurzem Tippen/Ruckeln)
      });
    }
    // Händler-Knopf: erscheint in der Nähe des Händlers (am PC: Taste E oder Händler anklicken)
    this.shopBtn = { visible: false, cx: undefined };
    this.shopBtn.text = this.txt('🛒 HÄNDLER (E)', 14, '#0f172a').setOrigin(0.5).setDepth(2).setVisible(false);
    this.shopBtn.zone = this.add.zone(0, 0, 10, 10).setInteractive().setDepth(3);
    this.shopBtn.zone.input.enabled = false;
    this.shopBtn.zone.on('pointerdown', () => { this.game.events.emit('ui:unlock'); this.game.events.emit('ui:shopReq'); });

    this.input.on('pointerup', (p) => this.release(p.id));
    this.input.on('pointerupoutside', (p) => this.release(p.id));
    this.input.on('gameout', () => { this.pressed.clear(); this.syncTouch(); });

    // Events vom Spiel
    const ev = this.game.events;
    ev.on('hud', (h) => { this.hud = h; this.refreshHud(); this.syncGear(); });
    ev.on('shop:near', (near) => { this.shopNear = near; });
    ev.on('shop:open', (st) => this.openShop(st));
    ev.on('shop:state', (st) => this.updateShop(st));
    ev.on('toast', (m, ms) => this.showToast(m, ms));
    ev.on('boss', (d) => {
      if (!d.visible) { this.bossData = null; this.tBossName.setVisible(false); this.drawGfx(); return; }
      if (!this.bossData) this.bossShown = 0;               // Leiste füllt sich beim Auftritt
      this.bossData = d;
      this.tBossName.setText(`${d.name.toUpperCase()}${d.enraged ? '  🔥' : ''}`)
        .setColor(d.enraged ? '#fdba74' : '#fde68a');
      this.drawGfx();
    });
    ev.on('chef', (d) => {
      if (d.on) { this.chefUntil = this.time.now + d.dur * 1000; this.tChef.setVisible(true); }
      else { this.chefUntil = 0; this.tChef.setVisible(false); this.chefGfx.clear(); }
    });
    ev.on('victory', (score, run) => this.showVictory(score, run));
    ev.on('gameover', (score, level, run) => this.showGameOver(score, level, run));

    this.layoutKey = '';
    this.layout(true);
    ev.emit('ui:ready');
    if (this.size().ch > this.size().cw) this.showToast('📱 Handy quer drehen für mehr Übersicht!', 5000);
  }

  txt(s, size, color, extra = {}) {
    return this.add.text(0, 0, s, { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: 'bold', ...extra })
      .setResolution(this.dpr);
  }

  size() { return { cw: this.scale.width / this.dpr, ch: this.scale.height / this.dpr }; }

  // ------------------------------------------------------------- Eingaben
  release(id) {
    if (this.pressed.delete(id)) this.syncTouch();
  }

  syncTouch() {
    const set = new Set(this.pressed.values());
    for (const k of ['left', 'right', 'up', 'down', 'attack']) touch[k] = set.has(k);
    this.drawGfx();
  }

  clearTouch() { this.pressed.clear(); this.syncTouch(); }

  onTop(id, b) {
    const ev = this.game.events;
    if (this.modal) return;
    if (id === 'levels') this.openLevels();
    else if (id === 'board') ev.emit('lb:open', {});
    else if (id === 'reset') ev.emit('ui:reset');
    else if (id === 'sound') {
      this.muted = !this.muted;
      b.text.setText(this.muted ? '🔇' : '🔊');
      ev.emit('ui:sound');
      this.showToast(this.muted ? 'Ton stumm' : 'Ton aktiv', 1500);
    } else if (id === 'full') {
      this.scale.toggleFullscreen();
      try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (_) {}
    }
  }

  /** Liegt der Punkt (in CSS-Pixeln) auf einem Button oder in einem offenen Menü? Dann kein Klick-Angriff. */
  isOverUI(x, y) {
    if (this.modal) return true;
    const sb = this.shopBtn;
    if (sb && sb.visible && Math.abs(x - sb.cx) <= sb.w / 2 + 6 && Math.abs(y - sb.cy) <= sb.h / 2 + 6) return true;
    for (const b of this.ctl) {
      if (b.cx === undefined || b.visible === false) continue;
      const r = b.size / 2 + 8;
      if (Math.abs(x - b.cx) <= r && Math.abs(y - b.cy) <= r) return true;
    }
    for (const b of this.topBtns) {
      const r = b.rect;
      if (r && x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 4 && y <= r.y + r.h + 8) return true;
    }
    return false;
  }

  // ---------------------------------------------------------------- Layout
  layout(force = false) {
    const { cw, ch } = this.size();
    const key = `${cw}x${ch}`;
    if (!force && key === this.layoutKey) return;
    this.layoutKey = key;

    const z = this.dpr;
    const cam = this.cameras.main;
    cam.setZoom(z);
    cam.setScroll(-(this.scale.width / 2) * (1 - 1 / z), -(this.scale.height / 2) * (1 - 1 / z));

    // HUD links
    this.tHearts.setPosition(14, 9);
    this.tLevel.setPosition(14, 31);
    this.tScore.setPosition(14, 50);
    this.tMoney.setPosition(14, 68);
    this.tScore.setVisible(true);
    this.toast.setPosition(cw / 2, 8);

    // Obere Buttons von rechts nach links
    let x = cw - 8;
    for (const b of [...this.topBtns].reverse()) {
      const w = Math.max(34, b.text.width + 22), h = 32;
      b.rect = { x: x - w, y: 6, w, h };
      b.text.setPosition(x - w / 2, 6 + h / 2);
      b.zone.setPosition(x - w / 2, 6 + h / 2).setSize(w + 4, h + 8);
      x -= w + 6;
    }

    // Steuerung
    const s = Math.max(52, Math.min(80, ch * 0.17));
    const m = 10;
    const place = (b, cx, cy, size) => {
      b.cx = cx; b.cy = cy; b.size = size;
      b.text.setPosition(cx, cy - size * 0.1).setFontSize(Math.round(size * 0.38));
      b.subText.setPosition(cx, cy + size * 0.3);
      b.zone.setPosition(cx, cy).setSize(size + 10, size + 10);
    };
    const [L, R, D, A, J] = this.ctl;
    const ds = s * 0.88, js = s * 1.1;
    place(L, m + s / 2, ch - m - s / 2, s);
    place(R, m + s + 8 + s / 2, ch - m - s / 2, s);
    place(D, m + 2 * (s + 8) + ds / 2, ch - m - ds / 2, ds);
    place(J, cw - m - js / 2, ch - m - js / 2, js);
    place(A, cw - m - js - 12 - s / 2, ch - m - s / 2, s);
    A.text.setFontSize(Math.round(s * 0.34));
    const S = this.ctl[5], ss = s * 0.82;
    place(S, A.cx, A.cy - s / 2 - 10 - ss / 2, ss);
    S.text.setFontSize(Math.round(ss * 0.36));

    // Händler-Knopf (erscheint in Händlernähe)
    const sb = this.shopBtn;
    sb.cx = cw / 2; sb.cy = ch - m - 26; sb.w = 168; sb.h = 46;
    sb.text.setPosition(sb.cx, sb.cy); sb.zone.setPosition(sb.cx, sb.cy).setSize(sb.w + 8, sb.h + 8);

    this.refreshHud();
    this.drawGfx();
  }

  refreshHud() {
    const h = this.hud;
    let hearts = '';
    for (let i = 0; i < h.maxHp; i++) hearts += i < h.hp ? '♥' : '♡';
    this.tHearts.setText(`POJ  ${hearts}`);
    this.tShield.setText('♥'.repeat(h.shield || 0)).setPosition(14 + this.tHearts.width + 6, 9);
    this.tLevel.setText(`LVL ${h.level}/${MAX_LEVEL}  |  ${h.grain}`);
    this.tScore.setText(`${String(h.score).padStart(6, '0')} Pkt`);
    const up = h.up || {};
    const gear = [];
    if (up.rifle) gear.push(`🔫${h.ammo}`);
    if (up.dmg) gear.push(`⚔+${up.dmg}`);
    if (up.reach) gear.push(`📏${up.reach}`);
    if (up.shoes) gear.push(`👟${up.shoes}`);
    this.tMoney.setText(`€ ${h.money || 0}${gear.length ? '   ' + gear.join('  ') : ''}`);
    this.drawGfx();
  }

  drawGfx() {
    const g = this.gfx;
    g.clear();
    // HUD-Plakette
    const pw = Math.max(this.tLevel.width, this.tHearts.width + this.tShield.width + 6, this.tScore.width, this.tMoney.width) + 24;
    g.fillStyle(0x0a0f1a, 0.8); g.fillRoundedRect(6, 4, pw, 84, 12);
    g.lineStyle(1, 0xf5b942, 0.35); g.strokeRoundedRect(6, 4, pw, 84, 12);

    for (const b of this.topBtns) {
      if (!b.rect) continue;
      g.fillStyle(0x0a0f1a, 0.84); g.fillRoundedRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h, 10);
      g.lineStyle(1, 0xf5b942, 0.35); g.strokeRoundedRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h, 10);
    }

    // Boss-Lebensleiste (oben Mitte)
    if (this.bossData) {
      const d = this.bossData;
      const { cw } = this.size();
      const bw = Math.max(150, Math.min(380, cw - 470)), bh = 14;
      const bx = cw / 2 - bw / 2, by = 58;
      g.fillStyle(0x0a0f1a, 0.88); g.fillRoundedRect(bx - 8, by - 26, bw + 16, bh + 34, 10);
      g.lineStyle(1, 0xf5b942, 0.5); g.strokeRoundedRect(bx - 8, by - 26, bw + 16, bh + 34, 10);
      g.fillStyle(0x3b0a0a, 1); g.fillRoundedRect(bx, by, bw, bh, 5);
      const frac = Math.max(0, Math.min(1, this.bossShown / d.maxHp));
      if (frac > 0.001) {
        g.fillStyle(d.enraged ? 0xf97316 : 0xdc2626, 1); g.fillRoundedRect(bx, by, Math.max(6, bw * frac), bh, 5);
        g.fillStyle(0xffffff, 0.18); g.fillRect(bx + 3, by + 2, Math.max(0, bw * frac - 6), 3);
      }
      if (d.maxHp <= 34) {                                   // Trefferstriche
        g.lineStyle(1, 0x000000, 0.45);
        for (let i = 1; i < d.maxHp; i++) g.lineBetween(bx + (bw * i) / d.maxHp, by, bx + (bw * i) / d.maxHp, by + bh);
      }
      g.lineStyle(2, 0xf5b942, 0.85); g.strokeRoundedRect(bx, by, bw, bh, 5);
      this.tBossName.setPosition(cw / 2, by - 21).setVisible(true);
    }

    const sb = this.shopBtn;                                              // Händler-Knopf
    if (sb && sb.visible && sb.cx !== undefined) {
      g.fillStyle(0x000000, 0.35); g.fillRoundedRect(sb.cx - sb.w / 2, sb.cy - sb.h / 2 + 4, sb.w, sb.h, 14);
      g.fillStyle(0xf59e0b, 1); g.fillRoundedRect(sb.cx - sb.w / 2, sb.cy - sb.h / 2, sb.w, sb.h, 14);
      g.lineStyle(2, 0xfde68a, 1); g.strokeRoundedRect(sb.cx - sb.w / 2, sb.cy - sb.h / 2, sb.w, sb.h, 14);
    }

    const down = new Set(this.pressed.values());
    for (const b of this.ctl) {
      if (b.cx === undefined || b.visible === false) continue;
      const on = down.has(b.act);
      const sz = b.size * (on ? 0.94 : 1);
      const a = on ? 0.98 : 0.8;
      g.fillStyle(0x000000, 0.35);
      if (b.round) g.fillCircle(b.cx, b.cy + 4, sz / 2); else g.fillRoundedRect(b.cx - sz / 2, b.cy - sz / 2 + 4, sz, sz, 16);
      g.fillStyle(b.fill, a);
      g.lineStyle(2, b.stroke, on ? 1 : 0.7);
      if (b.round) { g.fillCircle(b.cx, b.cy + (on ? 3 : 0), sz / 2); g.strokeCircle(b.cx, b.cy + (on ? 3 : 0), sz / 2); }
      else { g.fillRoundedRect(b.cx - sz / 2, b.cy - sz / 2 + (on ? 3 : 0), sz, sz, 16); g.strokeRoundedRect(b.cx - sz / 2, b.cy - sz / 2 + (on ? 3 : 0), sz, sz, 16); }
    }
  }

  update(time, delta) {
    this.layout();      // reagiert auf Größen-/Orientierungswechsel
    const showShop = this.shopNear && !this.modal;
    if (showShop !== this.shopBtn.visible) {
      this.shopBtn.visible = showShop;
      this.shopBtn.text.setVisible(showShop);
      this.shopBtn.zone.input.enabled = showShop;
      this.drawGfx();
    }
    if (this.chefUntil) this.drawChefWarning(time);
    if (this.bossData) {                                    // Leiste gleitet weich auf den echten Wert
      this.bossShown += (this.bossData.hp - this.bossShown) * Math.min(1, (delta / 1000) * 6);
      this.drawGfx();
    }
  }

  /** Warnung "Da Chef kummt!": pulsierender Text, rote Umrandung und Pfeile am rechten Bildrand. */
  drawChefWarning(time) {
    const { cw, ch } = this.size();
    const pulse = 0.5 + 0.5 * Math.sin(time / 90);
    const g = this.chefGfx;
    g.clear();
    g.lineStyle(10, 0xdc2626, 0.3 + 0.45 * pulse);
    g.strokeRect(5, 5, cw - 10, ch - 10);
    g.fillStyle(0xfacc15, 0.55 + 0.45 * pulse);                       // Pfeile "◀◀" rechts: von hier kommt er
    for (let i = 0; i < 3; i++) {
      const x = cw - 18 - i * 22 - ((time / 60) % 22);
      g.fillTriangle(x, ch * 0.62, x + 16, ch * 0.62 - 14, x + 16, ch * 0.62 + 14);
    }
    this.tChef.setPosition(cw / 2, ch * 0.27).setScale(1 + 0.07 * pulse).setColor(Math.floor(time / 140) % 2 ? '#fef08a' : '#fca5a5');
  }

  /** Schuss-Knopf nur anzeigen, wenn das Luftdruckgewehr gekauft wurde; Munition anzeigen. */
  syncGear() {
    const h = this.hud, has = Boolean(h.up && h.up.rifle);
    const b = this.ctl[5];
    if (b.visible !== has) {
      b.visible = has;
      b.text.setVisible(has); b.subText.setVisible(has); b.zone.input.enabled = has;
      if (!has) this.clearTouch();
      this.drawGfx();
    }
    if (has) b.subText.setText(h.ammo > 0 ? `${h.ammo} SCHUSS` : 'LEER');
  }

  // ------------------------------------------------------------ Händler-Fenster
  openShop(state) {
    if (this.modal) return;
    this.shopState = state;
    this.shopMsg = { text: 'Willkommen! Was darf es sein?', color: '#94a3b8' };
    this.openModal();
    this.shopActive = true;
    this.renderShop();
  }

  updateShop(state) {
    if (!this.shopActive || !this.modal) return;
    const r = state.result;
    this.shopState = state;
    if (r && r.ok) this.shopMsg = { text: `Gekauft: ${r.item.name} ✓`, color: '#86efac' };
    else if (r && r.reason === 'poor') this.shopMsg = { text: 'Zu wenig Geld!', color: '#fca5a5' };
    else if (r && (r.reason === 'max' || r.reason === 'full')) this.shopMsg = { text: r.reason === 'max' ? 'Schon auf Maximum.' : 'Munition ist voll.', color: '#fde68a' };
    this.renderShop();
  }

  renderShop() {
    const c = this.modal, st = this.shopState;
    while (c.length > 1) c.removeAt(1, true);                     // alles außer dem abdunkelnden Hintergrund neu aufbauen
    const { cw, ch } = this.size();
    const pw = Math.min(cw - 16, 680), ph = Math.min(ch - 16, 396);
    const px = (cw - pw) / 2, py = (ch - ph) / 2;
    const panel = this.add.graphics();
    panel.fillStyle(0x0f172a, 1); panel.fillRoundedRect(px, py, pw, ph, 18);
    panel.lineStyle(3, 0xf5b942, 0.9); panel.strokeRoundedRect(px, py, pw, ph, 18);
    c.add(panel);
    c.add(this.txt('🛒 Händler', 18, '#fcd34d').setPosition(px + 16, py + 10));
    c.add(this.txt(`€ ${st.money}`, 20, '#86efac').setOrigin(1, 0).setPosition(px + pw - 124, py + 10));
    this.button(c, px + pw - 58, py + 24, 100, 30, '✕ Schließen', 0x1e293b, '#e2e8f0', 12, () => this.closeModal());

    const top = py + 50, bottom = py + ph - 34;
    const n = st.items.length, rowH = Math.min(68, (bottom - top) / n);
    st.items.forEach((it, i) => {
      const y = top + i * rowH, cy = y + rowH / 2;
      const row = this.add.graphics();
      row.fillStyle(0x16213a, 0.9); row.fillRoundedRect(px + 10, y + 2, pw - 20, rowH - 4, 10);
      c.add(row);
      c.add(this.txt(it.icon, 24, '#ffffff').setOrigin(0.5).setPosition(px + 36, cy));
      c.add(this.txt(it.name, 14, '#f8fafc').setPosition(px + 62, y + 7));
      c.add(this.txt(it.desc, 10, '#94a3b8', { wordWrap: { width: pw - 62 - 168 } }).setPosition(px + 62, y + 26));
      // Stufenanzeige / Munitionsstand
      const info = it.max ? '●'.repeat(it.level) + '○'.repeat(it.max - it.level) : (it.info ? `${it.info} Schuss` : '');
      if (info) c.add(this.txt(info, 12, '#fde68a').setOrigin(1, 0.5).setPosition(px + pw - 150, cy));
      // Kaufen-Knopf
      const bx = px + pw - 76, bw = 120, bh = 34;
      if (it.status === 'max' || it.status === 'full') {
        c.add(this.txt(it.status === 'max' ? 'MAX' : 'VOLL', 14, '#94a3b8').setOrigin(0.5).setPosition(bx, cy));
      } else if (it.status === 'poor') {
        this.button(c, bx, cy, bw, bh, `${it.price} €`, 0x334155, '#94a3b8', 14, () => { this.shopMsg = { text: 'Zu wenig Geld!', color: '#fca5a5' }; this.renderShop(); });
      } else {
        this.button(c, bx, cy, bw, bh, `KAUFEN ${it.price} €`, 0x16a34a, '#ffffff', 13, () => this.game.events.emit('ui:buy', it.id));
      }
    });
    c.add(this.txt(this.shopMsg.text, 13, this.shopMsg.color).setPosition(px + 16, py + ph - 26));
  }

  // ----------------------------------------------------------------- Toast
  showToast(msg, ms = 3600) {
    this.toast.setText(msg).setAlpha(1);
    if (this.toastTween) this.toastTween.remove();
    this.toastTween = this.tweens.add({ targets: this.toast, alpha: 0, delay: ms, duration: 400 });
  }

  // ----------------------------------------------------------------- Modals
  openModal() {
    this.clearTouch();
    this.game.events.emit('ui:modal', true);
    const { cw, ch } = this.size();
    const c = this.add.container(0, 0).setDepth(100);
    c.add(this.add.rectangle(0, 0, cw, ch, 0x020617, 0.92).setOrigin(0, 0).setInteractive());
    this.modal = c;
    return { c, cw, ch };
  }

  closeModal() {
    if (this.modal) this.modal.destroy();
    this.modal = null;
    this.shopActive = false;
    this.game.events.emit('ui:modal', false);
  }

  button(c, x, y, w, h, label, fill, tc, size, onClick, stroke = 0xffffff) {
    const r = this.add.rectangle(x, y, w, h, fill, 1).setStrokeStyle(1, stroke, 0.35).setInteractive({ useHandCursor: true });
    const t = this.txt(label, size, tc).setOrigin(0.5).setPosition(x, y);
    r.on('pointerdown', () => r.setAlpha(0.7));
    r.on('pointerout', () => r.setAlpha(1));
    r.on('pointerup', () => { r.setAlpha(1); onClick(); });
    r.on('pointerupoutside', () => r.setAlpha(1));
    c.add([r, t]);
    return r;
  }

  openLevels() {
    if (this.modal) return;
    const { c, cw, ch } = this.openModal();
    const pw = Math.min(cw - 16, 760), ph = ch - 16;
    const px = (cw - pw) / 2, py = 8;
    const panel = this.add.graphics();
    panel.fillStyle(0x0f172a, 1); panel.fillRoundedRect(px, py, pw, ph, 16);
    panel.lineStyle(2, 0xf5b942, 0.5); panel.strokeRoundedRect(px, py, pw, ph, 16);
    c.add(panel);
    c.add(this.txt('LEVEL WÄHLEN (1–50)', 15, '#fbbf24').setPosition(px + 16, py + 12));
    c.add(this.txt('6 Getreideböden • Paletten, Big Bags & LKWs • Level 50: Prinzessin retten', 10, '#94a3b8').setPosition(px + 16, py + 34));
    this.button(c, px + pw - 52, py + 24, 84, 30, '✕ Zurück', 0x1e293b, '#e2e8f0', 12, () => this.closeModal());

    const cols = pw >= 600 ? 10 : 5, rows = 50 / cols;
    const gx = px + 12, gy = py + 62, gw = pw - 24, gh = ph - 74;
    const cw2 = gw / cols, ch2 = Math.min(56, gh / rows);
    for (let lv = 1; lv <= 50; lv++) {
      const col = (lv - 1) % cols, row = Math.floor((lv - 1) / cols);
      const x = gx + col * cw2 + cw2 / 2, y = gy + row * ch2 + ch2 / 2;
      const is50 = lv === 50, cur = lv === this.hud.level;
      const fill = is50 ? 0x4c1d2e : cur ? 0x5b4210 : 0x1e293b;
      const stroke = is50 ? 0xfb7185 : cur ? 0xfbbf24 : 0x334155;
      const r = this.add.rectangle(x, y, cw2 - 5, ch2 - 5, fill, 1).setStrokeStyle(1.5, stroke).setInteractive({ useHandCursor: true });
      r.on('pointerup', () => { this.closeModal(); this.game.events.emit('ui:level', lv); });
      c.add(r);
      c.add(this.txt(String(lv), 12, is50 ? '#fecdd3' : '#f1f5f9').setOrigin(0.5, ch2 > 36 ? 1 : 0.5).setPosition(x, ch2 > 36 ? y + 1 : y));
      if (ch2 > 36) c.add(this.txt(is50 ? '👑' : getGrainForLevel(lv).name, 8, '#94a3b8').setOrigin(0.5, 0).setPosition(x, y + 2));
    }
  }

  showVictory(score, run) {
    if (this.modal) this.closeModal();
    const { c, cw, ch } = this.openModal();
    const board = isConfigured();
    const w = Math.min(cw - 24, 420), h = Math.min(ch - 16, board ? 350 : 290);
    const x = (cw - w) / 2, y = (ch - h) / 2;
    const panel = this.add.graphics();
    panel.fillStyle(0x0f172a, 1); panel.fillRoundedRect(x, y, w, h, 22);
    panel.lineStyle(3, 0xfbbf24, 1); panel.strokeRoundedRect(x, y, w, h, 22);
    c.add(panel);
    const mid = cw / 2;
    c.add(this.txt('👑🏰🌾', 30, '#fff').setOrigin(0.5, 0).setPosition(mid, y + 12));
    c.add(this.txt('PRINZESSIN GERETTET!', 22, '#fcd34d').setOrigin(0.5, 0).setPosition(mid, y + 58));
    c.add(this.txt('Prince Of Judenau hat alle 50 Getreidespeicher-Level\nbezwungen und die Prinzessin befreit!', 12, '#cbd5e1', { align: 'center' })
      .setOrigin(0.5, 0).setPosition(mid, y + 94));
    c.add(this.txt(`Level geschafft: ${run ? run.cleared : 50}/50  •  PUNKTE: ${Math.floor(score)}`, 16, '#6ee7b7').setOrigin(0.5, 0).setPosition(mid, y + 145));
    if (board) {
      const canEnter = run && run.valid && run.cleared >= 1;
      this.button(c, mid, y + h - 104, w - 48, 44, canEnter ? '🏆 IN BESTENLISTE EINTRAGEN' : '🏆 BESTENLISTE ANSEHEN', canEnter ? 0x2563eb : 0x1e293b, '#ffffff', 14, () => {
        this.game.events.emit('lb:open', { entry: run ? { id: run.id, valid: run.valid, levels: run.cleared, score } : null });
      });
    }
    this.button(c, mid, y + h - 46, w - 48, 44, 'NOCHMAL SPIELEN (LVL 1)', 0xf59e0b, '#0f172a', 14, () => {
      this.closeModal();
      this.game.events.emit('ui:again');
    });
  }


  showGameOver(score, level, run) {
    if (this.modal) this.closeModal();
    const { c, cw, ch } = this.openModal();
    const board = isConfigured();
    const w = Math.min(cw - 24, 420), h = Math.min(ch - 16, board ? 292 : 230);
    const x = (cw - w) / 2, y = (ch - h) / 2, mid = cw / 2;
    const cleared = run ? run.cleared : 0;
    const panel = this.add.graphics();
    panel.fillStyle(0x0f172a, 1); panel.fillRoundedRect(x, y, w, h, 22);
    panel.lineStyle(3, 0xef4444, 1); panel.strokeRoundedRect(x, y, w, h, 22);
    c.add(panel);
    c.add(this.txt('GAME OVER', 28, '#f87171').setOrigin(0.5, 0).setPosition(mid, y + 18));
    c.add(this.txt('Alle Herzen verloren!', 14, '#cbd5e1').setOrigin(0.5, 0).setPosition(mid, y + 62));
    c.add(this.txt(`Level geschafft: ${cleared}/50  •  PUNKTE: ${Math.floor(score)}`, 14, '#6ee7b7').setOrigin(0.5, 0).setPosition(mid, y + 92));
    if (board) {
      const canEnter = run && run.valid && cleared >= 1;
      this.button(c, mid, y + h - 104, w - 48, 44, canEnter ? '🏆 IN BESTENLISTE EINTRAGEN' : '🏆 BESTENLISTE ANSEHEN', canEnter ? 0x2563eb : 0x1e293b, '#ffffff', 14, () => {
        this.game.events.emit('lb:open', { entry: run ? { id: run.id, valid: run.valid, levels: cleared, score } : null });
      });
    }
    this.button(c, mid, y + h - 46, w - 48, 46, 'VON VORNE ANFANGEN (LEVEL 1)', 0xf59e0b, '#0f172a', 14, () => {
      this.closeModal();
      this.game.events.emit('ui:again');
    });
  }

}
