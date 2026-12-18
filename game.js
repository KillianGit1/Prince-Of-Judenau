/* Prince Of Judenau – automatisch erzeugt von tools/build.mjs. NICHT von Hand bearbeiten (Quelle: src/). */
(function () {
'use strict';
const __m = {};

// ===== src/assets.js =====
__m["src/assets.js"] = (function () {
// ============================================================================
//  GRAFIK-AUSTAUSCH: Eigene PNGs hier eintragen – sie ersetzen automatisch die
//  im Code gezeichneten Platzhalter (gleicher Schlüssel = gleiche Rolle).
//
//  Beispiele:
//    images: { 'pallet_84_24': 'assets/pallet.png', 'coin': 'assets/coin.png' }
//    sheets: { 'pj_run': { url: 'assets/prince_run.png', frameWidth: 96, frameHeight: 64 } }
//
//  Schlüssel der Platzhalter (siehe src/textures.js):
//    Figuren:   pj_idle_0..3, pj_run_0..7, pj_crouch_0..1, pj_slash_0..3
//               rat_0..7, mouse_0..7, pigeon_0..7
//    Welt:      ground_0..5 (je Getreideart), silo, bg_grad, dot
//    Objekte:   pallet_<w>_<h>, bigbag_<farbe>_<w>_<h>, trailer_<w>_<h>,
//               cab_<farbe>_<w>_<h>, rope, coin, heart
//    Bosse:     boss<1-5>_walk_0..3, boss<1-5>_windup_0, _charge_0, _jump_0, _smash_0, _stun_0
//               (1=Vinko, 2=Huso, 3=Petru, 4=Markus, 5=Arni; Ankerpunkt = Fußmitte)
//    Rüstung:   <typ>_a1_0..7, _a2_, _a3_ (gepanzerte Monster; typ = rat | mouse | pigeon)
//    Event:     tesla (200x80, Blick nach links; Trefferbox bei x14..186, y18..70)
//    Huso-LKW:  huso_truck_r / huso_truck_l (240x110, Boden bei y=100, Körper bei x 20..220), proj_tire
//    Shop:      shop (160x140, Boden bei y=136), rifle (44x16), proj_pellet (18x8), coin = Euro-Münze
//    Projektile: proj_sack, proj_wave, barrier
//    Ziele:     goal_gate, princess
// ============================================================================
const ASSETS = {
  images: {},
  sheets: {}
};

return { ASSETS };
})();

// ===== src/config.js =====
__m["src/config.js"] = (function () {
// Konstanten & Getreidearten (Bodenmaterial je Level)
const STAGE_H = 540;      // logische Spielhöhe (Breite ergibt sich aus Seitenverhältnis)
const MAX_LEVEL = 50;
const hex = (s) => parseInt(s.replace('#', ''), 16);

const GRAINS = [
  {
    id: 'weizen',
    name: 'Weizen',
    top: '#eab308',
    bevel: '#facc15',
    mid: '#ca8a04',
    deep: '#713f12',
    kernel: '#fef08a',
    speedMult: 1.0,
    jumpMult: 1.0,
    accelMult: 1.0,
    wave: 1.6
  },
  {
    id: 'mais',
    name: 'Mais',
    top: '#f59e0b',
    bevel: '#fde047',
    mid: '#d97706',
    deep: '#78350f',
    kernel: '#fef9c3',
    speedMult: 0.96,
    jumpMult: 1.05,
    accelMult: 0.95,
    wave: 2.5
  },
  {
    id: 'gerste',
    name: 'Gerste',
    top: '#d97706',
    bevel: '#fbbf24',
    mid: '#b45309',
    deep: '#5c2d0c',
    kernel: '#fde68a',
    speedMult: 1.04,
    jumpMult: 1.0,
    accelMult: 1.08,
    wave: 1.3
  },
  {
    id: 'roggen',
    name: 'Roggen',
    top: '#92400e',
    bevel: '#b45309',
    mid: '#78350f',
    deep: '#451a03',
    kernel: '#fbbf24',
    speedMult: 0.92,
    jumpMult: 0.99,
    accelMult: 1.15,
    wave: 2.8
  },
  {
    id: 'hafer',
    name: 'Hafer',
    top: '#e2c792',
    bevel: '#f3e5c3',
    mid: '#bfa065',
    deep: '#6b5632',
    kernel: '#ffffff',
    speedMult: 1.08,
    jumpMult: 1.02,
    accelMult: 0.72,
    wave: 1.1
  },
  {
    id: 'sonnenblume',
    name: 'Sonnenblume',
    top: '#374151',
    bevel: '#4b5563',
    mid: '#1f2937',
    deep: '#111827',
    kernel: '#f59e0b',
    speedMult: 0.95,
    jumpMult: 1.01,
    accelMult: 1.22,
    wave: 3.1
  }
];

function getGrainForLevel(lv) {
  return GRAINS[(lv - 1) % GRAINS.length];
}


// ---------------------------------------------------------------------------
// BOSSE: Mini-Bosse in Level 10/20/30/40, End-Boss in Level 50.
// Je höher das Level, desto mehr Leben, Tempo, Angriffe und kürzere Pausen.
//   hp      = Treffer bis zum Sieg (Schwert oder Draufspringen = je 1)
//   speed   = Laufgeschwindigkeit, charge = Geschwindigkeit beim Sturmangriff
//   cd      = Pause zwischen Angriffen (Sekunden)
//   attacks = freigeschaltete Angriffe: charge (Sturmangriff), slam (Sprung + Schockwellen),
//             throw (Sack-Würfe), summon (ruft Mäuse),
//             tire (rollt einen LKW-Reifen), truck (Husos LKW-Überfahrangriff)
// ---------------------------------------------------------------------------
const BOSS_LEVELS = [10, 20, 30, 40, 50];
const BOSS_DEFS = {
  10: { tier: 1, name: 'Huso',   hp: 16, scale: 1.0,  wMul: 1.15, speed: 70,  charge: 310, cd: 2.1,  attacks: ['tire', 'truck'] },
  20: { tier: 2, name: 'Vinko',  hp: 26, scale: 1.08, speed: 84,  charge: 340, cd: 1.9,  attacks: ['charge', 'slam'] },
  30: { tier: 3, name: 'Petru',  hp: 38, scale: 1.16, speed: 98,  charge: 370, cd: 1.6,  attacks: ['charge', 'slam', 'throw'] },
  40: { tier: 4, name: 'Markus', hp: 52, scale: 1.26, speed: 112, charge: 400, cd: 1.4,  attacks: ['charge', 'slam', 'throw', 'summon'] },
  50: { tier: 5, name: 'Arni',   hp: 75, scale: 1.42, speed: 128, charge: 440, cd: 1.15, attacks: ['charge', 'slam', 'throw', 'summon'] }
};

// ---------------------------------------------------------------------------
// EVENT "Da Chef kummt!": Ein grauer Tesla rast von rechts nach links über den Bildschirm.
// CHEF_CHANCE = Wahrscheinlichkeit pro Level (0.05 = 5 %), gilt auch für Boss-Level/Bosskämpfe.
// ---------------------------------------------------------------------------
const CHEF_CHANCE = 0.05;
const CHEF = {
  warn: 2.4,        // Sekunden Vorwarnung
  speed: 1250,      // Tempo in px/s (sehr schnell)
  damage: 5,        // Schaden an Spieler (Herzen) und Monstern (HP)
  w: 172, h: 52     // Größe der Trefferbox
};

// Husos LKW (Level-10-Boss): weißer Koffer-LKW, fährt als Angriff quer durch die Arena.
const HUSO_TRUCK = {
  w: 200, h: 66,        // Trefferbox (Koffer 138 px hoch 66, Fahrerhaus 62 px hoch 54)
  boxW: 138, cabW: 62, cabH: 54,
  speed: 760,           // Höchsttempo px/s (schneller = kürzer "überdeckt" er den Spieler = leichter zu überspringen)
  accel: 1400,
  damage: 2,            // Herzen bei Überfahren (nicht blockbar)
  cooldown: 7,          // Sekunden bis der LKW erneut kommen kann (wütend: ca. 4,6)
  plate: 'EU 797 BX',
  lettering: 'Huso Islamovic Transporte'
};

// ---------------------------------------------------------------------------
// GELD & SHOP: Eine Münze = 1 Euro (keine Punkte). Einnahmequellen:
//   * 1 Münze pro Level am Boden
//   * jeder Boss lässt 10 Münzen fallen
//   * besiegte Monster lassen eine Münze herausspringen: Ratte 1 €, Taube 1 €, Maus 0 € (egal wer sie tötet, egal ob gepanzert;
//     wer in eine Grube fällt, droppt nichts)
// Der Händler steht nach den Bosskämpfen in Level 10/20/30/40 in der Arena (nach Arni endet das Spiel).
// Preise = ursprüngliche Preise +50 %, aufgerundet. Alles zusammen kostet 370 € (+ Munition).
// ---------------------------------------------------------------------------
const BOSS_COINS = 10;
const ENEMY_COINS = { mouse: 0, rat: 1, pigeon: 1 };
const SHOP_LEVELS = [10, 20, 30, 40];
const SWORD_REACH = 54;                 // Grundreichweite des Schwerts in px
const SHOP = {
  rifle: { icon: '🔫', name: 'Luftdruckgewehr',    desc: 'Schießt geradeaus (Taste F / 🔫-Knopf / Rechtsklick). Inkl. 10 Schuss.', price: 38, ammo: 10 },
  ammo:  { icon: '🎯', name: 'Munition',           desc: '+10 Schuss für das Luftdruckgewehr (max. 40).', price: 9, pack: 10, max: 40 },
  reach: { icon: '📏', name: 'Schwert: Reichweite', desc: '+25 % Reichweite pro Stufe.', prices: [23, 38, 60], step: 0.25 },
  dmg:   { icon: '⚔️', name: 'Schwert: Schaden',   desc: '+1 Schaden pro Schlag pro Stufe.', prices: [45, 83] },
  shoes: { icon: '👟', name: 'Sprungschuhe',        desc: 'Du springst pro Stufe 12 % höher.', prices: [30, 53], step: 0.12 }
};
const RIFLE = { speed: 950, cooldown: 0.38, damage: 1, range: 0.85 };   // range = Flugzeit in s

return { STAGE_H, MAX_LEVEL, hex, GRAINS, getGrainForLevel, BOSS_LEVELS, BOSS_DEFS, CHEF_CHANCE, CHEF, HUSO_TRUCK, BOSS_COINS, ENEMY_COINS, SHOP_LEVELS, SWORD_REACH, SHOP, RIFLE };
})();

// ===== src/textures.js =====
__m["src/textures.js"] = (function () {
// Prozedurale Platzhalter-Texturen (Canvas 2D). Jede Textur wird nur erzeugt,
// wenn unter dem Schlüssel nicht schon ein echtes Bild aus assets.js geladen wurde.
const { GRAINS, BOSS_DEFS } = __m["src/config.js"];

const TAU = Math.PI * 2;

function make(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, Math.ceil(w), Math.ceil(h));
  draw(tex.getContext(), Math.ceil(w), Math.ceil(h));
  tex.refresh();
  return key;
}

function quad(c, x0, y0, cx, cy, x1, y1) { c.quadraticCurveTo(cx, cy, x1, y1); }

// ------------------------------------------------------------------ Figuren
const PJ_FRAMES = { idle: 4, run: 8, crouch: 2, slash: 4 };
const PJ_ORIGIN = { x: 48, y: 8, w: 96, h: 64 };   // Ankerpunkt = Oberkante der Hitbox, Mitte

function drawPlayer(c, { stride = 0, crouch = false, slash = false, scarf = 0 }) {
  const ph = 50;
  const shift = crouch ? 10 : 0;
  c.save();
  c.translate(PJ_ORIGIN.x, PJ_ORIGIN.y + shift);
  c.lineCap = 'round';

  c.strokeStyle = '#f1f5f9'; c.lineWidth = 5.5;
  c.beginPath();
  c.moveTo(-4, ph - 17 - shift); c.lineTo(-4 + stride, ph - 3 - shift);
  c.moveTo(4, ph - 17 - shift); c.lineTo(4 - stride, ph - 3 - shift);
  c.stroke();

  c.fillStyle = '#dc2626';
  c.beginPath(); c.roundRect(-10, 14, 20, 21, 5); c.fill();
  c.strokeStyle = '#facc15'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-10, 32); c.lineTo(10, 32); c.stroke();

  c.fillStyle = '#fcd34d';
  c.beginPath(); c.arc(0, 8, 8, 0, TAU); c.fill();
  c.fillStyle = '#fef08a'; c.fillRect(-8.5, 1, 17, 4.5);

  c.strokeStyle = '#ef4444'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-7, 5);
  quad(c, -7, 5, -17, 4 + Math.sin(scarf) * 5, -23, 10 + Math.cos(scarf * 0.9) * 4);
  c.stroke();

  if (slash) {
    c.strokeStyle = '#f8fafc'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(6, 22); c.lineTo(36, 13); c.stroke();
  } else if (crouch) {
    c.strokeStyle = '#38bdf8'; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(11, 8); c.lineTo(11, 31); c.stroke();
  }
  c.restore();
}

function makePlayerFrames(scene) {
  const { w, h } = PJ_ORIGIN;
  for (let i = 0; i < PJ_FRAMES.idle; i++)
    make(scene, `pj_idle_${i}`, w, h, (c) => drawPlayer(c, { scarf: (i / PJ_FRAMES.idle) * TAU }));
  for (let i = 0; i < PJ_FRAMES.run; i++)
    make(scene, `pj_run_${i}`, w, h, (c) =>
      drawPlayer(c, { stride: Math.sin((i / PJ_FRAMES.run) * TAU) * 8, scarf: (i / PJ_FRAMES.run) * TAU * 2 }));
  for (let i = 0; i < PJ_FRAMES.crouch; i++)
    make(scene, `pj_crouch_${i}`, w, h, (c) => drawPlayer(c, { crouch: true, scarf: i * 2 }));
  for (let i = 0; i < PJ_FRAMES.slash; i++)
    make(scene, `pj_slash_${i}`, w, h, (c) => drawPlayer(c, { slash: true, scarf: i * 1.5 }));
}

const ENEMY_FRAMES = 8;

function drawRat(c, ph) {
  c.translate(36, 22);
  const w = 44, h = 28;
  c.fillStyle = '#57534e';
  c.beginPath(); c.ellipse(0, 2, w * 0.44, h * 0.42, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(w * 0.34, -1, 8, 0, TAU); c.fill();
  c.fillStyle = '#ef4444';
  c.beginPath(); c.arc(w * 0.42, -3, 2.2, 0, TAU); c.fill();
  c.strokeStyle = '#fb7185'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(-w * 0.42, 3);
  quad(c, 0, 0, -w * 0.68, -5 + Math.sin(ph) * 5, -w * 0.78, 4);
  c.stroke();
}

function drawMouse(c, ph) {
  c.translate(28, 18);
  const w = 28, h = 18;
  c.fillStyle = '#9ca3af';
  c.beginPath(); c.ellipse(0, 2, w * 0.42, h * 0.4, 0, 0, TAU); c.fill();
  c.fillStyle = '#f9a8d4';
  c.beginPath(); c.arc(w * 0.16, -6, 4.5, 0, TAU); c.fill();
  c.strokeStyle = '#f472b6'; c.lineWidth = 1.8;
  c.beginPath(); c.moveTo(-w * 0.38, 3); c.lineTo(-w * 0.72, -2 + Math.cos(ph) * 3); c.stroke();
}

function drawPigeon(c, ph) {
  c.translate(32, 24);
  const w = 34, h = 24;
  const flap = Math.sin(ph) * 10;
  c.fillStyle = '#64748b';
  c.beginPath(); c.ellipse(0, 0, w * 0.42, h * 0.38, -0.1, 0, TAU); c.fill();
  c.fillStyle = '#f59e0b';
  c.beginPath(); c.moveTo(w * 0.42, -5); c.lineTo(w * 0.58, -3); c.lineTo(w * 0.42, -1); c.closePath(); c.fill();
  c.fillStyle = '#94a3b8';
  c.beginPath(); c.moveTo(-4, -2);
  quad(c, 0, 0, 2, -14 + flap, 12, -2 + flap * 0.6);
  c.closePath(); c.fill();
}

const ENEMY_DRAW = {
  rat:    { draw: drawRat,    w: 72, h: 44, ox: 36, oy: 22, a: { hx: 15,  hy: -1, hr: 8,   bx: 0, by: 2, rx: 19.4, ry: 11.8 } },
  mouse:  { draw: drawMouse,  w: 56, h: 36, ox: 28, oy: 18, a: { hx: 4.5, hy: -6, hr: 4.5, bx: 0, by: 2, rx: 11.8, ry: 7.2 } },
  pigeon: { draw: drawPigeon, w: 64, h: 48, ox: 32, oy: 24, a: { hx: 11,  hy: -6, hr: 6,   bx: 0, by: 0, rx: 14.3, ry: 9.1 } }
};

// Rüstung (Stufe 1 = Eisen, 2 = Stahl mit Helmbusch, 3 = schwarz-golden mit Stacheln)
function drawArmor(c, a, tier) {
  const metal = ['#94a3b8', '#e2e8f0', '#fbbf24'][tier - 1];
  const edge = ['#475569', '#64748b', '#78350f'][tier - 1];
  const plate = tier === 3 ? '#1f2937' : metal;
  const trim = tier === 3 ? '#fbbf24' : edge;
  c.lineWidth = 1.5; c.lineJoin = 'round';

  // Rückenpanzer (obere Körperhälfte) mit Rippen
  c.fillStyle = plate; c.strokeStyle = trim;
  c.beginPath(); c.ellipse(a.bx, a.by - 0.5, a.rx * 0.86, a.ry * 0.95, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
  for (let k = -1; k <= 1; k++) {
    c.beginPath(); c.moveTo(a.bx + k * a.rx * 0.4, a.by - a.ry * 0.9); c.lineTo(a.bx + k * a.rx * 0.4, a.by - 0.5); c.stroke();
  }
  if (tier >= 2) {                                   // Brustplatte mit Niete
    c.fillStyle = tier === 3 ? '#fbbf24' : '#f1f5f9';
    c.beginPath(); c.arc(a.bx + a.rx * 0.45, a.by - a.ry * 0.2, a.ry * 0.28, 0, TAU); c.fill();
  }
  if (tier === 3) {                                  // Rückenstacheln
    c.fillStyle = '#fbbf24';
    for (let k = -2; k <= 1; k++) {
      const sx = a.bx + k * a.rx * 0.3, sy = a.by - a.ry * 0.9;
      c.beginPath(); c.moveTo(sx - 2.5, sy); c.lineTo(sx, sy - 6); c.lineTo(sx + 2.5, sy); c.closePath(); c.fill();
    }
  }

  // Helm
  const hr = a.hr + 1.5;
  c.fillStyle = metal; c.strokeStyle = edge;
  c.beginPath(); c.arc(a.hx, a.hy - 0.5, hr, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = edge; c.fillRect(a.hx - hr, a.hy - 0.5, hr * 2, 1.6);
  if (tier >= 2) {                                   // Helmbusch
    c.fillStyle = tier === 3 ? '#dc2626' : '#ef4444';
    c.beginPath(); c.moveTo(a.hx - 1.5, a.hy - hr); c.lineTo(a.hx + 1, a.hy - hr - 5); c.lineTo(a.hx + 3.5, a.hy - hr); c.closePath(); c.fill();
  }
  if (tier === 3) {                                  // kleine Hörner
    c.fillStyle = '#f5f5f4';
    c.beginPath(); c.moveTo(a.hx - hr + 1, a.hy - 2); c.lineTo(a.hx - hr - 3, a.hy - hr - 2); c.lineTo(a.hx - hr + 4, a.hy - 4); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(a.hx + hr - 1, a.hy - 2); c.lineTo(a.hx + hr + 3, a.hy - hr - 2); c.lineTo(a.hx + hr - 4, a.hy - 4); c.closePath(); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1;     // Glanz
  c.beginPath(); c.arc(a.hx, a.hy - 0.5, hr - 2, Math.PI * 1.15, Math.PI * 1.55); c.stroke();
}

function makeEnemyFrames(scene) {
  for (let i = 0; i < ENEMY_FRAMES; i++) {
    const ph = (i / ENEMY_FRAMES) * TAU;
    for (const [type, d] of Object.entries(ENEMY_DRAW)) {
      make(scene, `${type}_${i}`, d.w, d.h, (c) => d.draw(c, ph));
      for (let tier = 1; tier <= 3; tier++) {          // gepanzerte Varianten: <typ>_a<stufe>_<frame>
        make(scene, `${type}_a${tier}_${i}`, d.w, d.h, (c) => { d.draw(c, ph); drawArmor(c, d.a, tier); });
      }
    }
  }
}

// ------------------------------------------------------------ Tesla ("Da Chef kummt!")
// Texturgröße 200x80, Blick nach links. Trefferbox (172x52) liegt bei x 14..186, y 18..70.
const TESLA_TEX = { w: 200, h: 80, offX: 14, offY: 18 };

function drawTesla(c) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  // Schatten
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(100, 70, 86, 5, 0, 0, TAU); c.fill();

  // Karosserie (schlanke Limousine, grau metallic)
  const body = () => {
    c.beginPath();
    c.moveTo(16, 60); c.lineTo(14, 48);
    c.quadraticCurveTo(16, 40, 34, 36);
    c.lineTo(70, 30);
    c.quadraticCurveTo(92, 16, 118, 15);
    c.quadraticCurveTo(160, 16, 178, 40);
    c.lineTo(186, 48); c.lineTo(185, 60);
    c.closePath();
  };
  const g = c.createLinearGradient(0, 15, 0, 62);
  g.addColorStop(0, '#e5e7eb'); g.addColorStop(0.45, '#9ca3af'); g.addColorStop(1, '#6b7280');
  body(); c.fillStyle = g; c.fill(); c.strokeStyle = '#374151'; c.lineWidth = 2; c.stroke();

  // Fensterband + Glasdach
  c.beginPath();
  c.moveTo(75, 31); c.quadraticCurveTo(94, 20, 118, 19); c.quadraticCurveTo(152, 20, 171, 38); c.lineTo(75, 38); c.closePath();
  c.fillStyle = '#1e293b'; c.fill();
  c.strokeStyle = 'rgba(148,163,184,0.55)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(84, 28); c.lineTo(104, 22); c.stroke();
  c.strokeStyle = '#9ca3af'; c.lineWidth = 2;                       // B-Säule
  c.beginPath(); c.moveTo(130, 19.5); c.lineTo(133, 38); c.stroke();

  // Türlinie, Griff, Schweller
  c.strokeStyle = '#4b5563'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(133, 38); c.lineTo(134, 57); c.moveTo(78, 38); c.lineTo(76, 57); c.stroke();
  c.fillStyle = '#d1d5db'; c.fillRect(110, 41, 10, 2.5); c.fillRect(150, 41, 10, 2.5);
  c.fillStyle = '#4b5563'; c.fillRect(30, 56, 142, 4);

  // Scheinwerfer (vorn links) und Rücklicht (hinten rechts)
  const hl = c.createRadialGradient(20, 44, 1, 20, 44, 14);
  hl.addColorStop(0, 'rgba(254,249,195,0.95)'); hl.addColorStop(1, 'rgba(254,249,195,0)');
  c.fillStyle = hl; c.beginPath(); c.arc(20, 44, 14, 0, TAU); c.fill();
  c.fillStyle = '#fef9c3'; c.beginPath(); c.moveTo(16, 42); c.lineTo(30, 40); c.lineTo(28, 45); c.lineTo(16, 47); c.closePath(); c.fill();
  c.fillStyle = '#ef4444'; c.beginPath(); c.moveTo(179, 42); c.lineTo(186, 47); c.lineTo(185, 52); c.lineTo(178, 46); c.closePath(); c.fill();

  // Fahrer: Mann mit kurzen braunen Haaren (im Seitenfenster, blickt nach links)
  c.save();
  c.beginPath(); c.rect(75, 22, 96, 16); c.clip();
  c.fillStyle = '#1f2937';                                          // Anzug
  c.beginPath(); c.moveTo(90, 40); c.quadraticCurveTo(92, 33, 100, 33); c.quadraticCurveTo(110, 33, 112, 40); c.closePath(); c.fill();
  c.fillStyle = '#f8fafc';                                          // Hemdkragen
  c.beginPath(); c.moveTo(97, 33); c.lineTo(101, 38); c.lineTo(105, 33); c.closePath(); c.fill();
  c.fillStyle = '#5b3a29';                                          // Haare (kurz, braun)
  c.beginPath(); c.arc(101, 25.5, 7.8, 0, TAU); c.fill();
  c.fillStyle = '#f0c9a0';                                          // Gesicht
  c.beginPath(); c.arc(99, 27.8, 6.3, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(93.2, 27.5); c.lineTo(90.8, 29.5); c.lineTo(93.5, 30.2); c.closePath(); c.fill();   // Nase
  c.fillStyle = '#e0ae86'; c.beginPath(); c.arc(103.2, 28.4, 1.8, 0, TAU); c.fill();                             // Ohr
  c.fillStyle = '#111827'; c.beginPath(); c.arc(96.2, 26.6, 1.1, 0, TAU); c.fill();                              // Auge
  c.strokeStyle = '#3b2415'; c.lineWidth = 1.3;                                                                  // böse Braue
  c.beginPath(); c.moveTo(93.5, 24.2); c.lineTo(98.5, 25.6); c.stroke();
  c.strokeStyle = '#7f1d1d'; c.lineWidth = 1.2;                                                                  // Mund
  c.beginPath(); c.moveTo(94.5, 31.6); c.lineTo(98, 31.2); c.stroke();
  c.restore();

  // Räder
  for (const wx of [50, 150]) {
    c.fillStyle = '#111827'; c.beginPath(); c.arc(wx, 58, 14.5, 0, TAU); c.fill();           // Radkasten
    c.fillStyle = '#0b0f1a'; c.beginPath(); c.arc(wx, 58, 12, 0, TAU); c.fill();              // Reifen
    c.fillStyle = '#d1d5db'; c.beginPath(); c.arc(wx, 58, 7.5, 0, TAU); c.fill();              // Felge
    c.strokeStyle = '#6b7280'; c.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { const ang = (k / 5) * TAU; c.beginPath(); c.moveTo(wx, 58); c.lineTo(wx + Math.cos(ang) * 7, 58 + Math.sin(ang) * 7); c.stroke(); }
    c.fillStyle = '#6b7280'; c.beginPath(); c.arc(wx, 58, 2.4, 0, TAU); c.fill();
  }
}

// ------------------------------------------------------------------- Welt
function makeWorld(scene) {
  make(scene, 'dot', 8, 8, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(4, 4, 4, 0, TAU); c.fill(); });
  make(scene, 'rope', 3, 8, (c) => { c.fillStyle = '#94a3b8'; c.fillRect(0, 0, 3, 8); });

  make(scene, 'bg_grad', 4, 540, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#090e18'); g.addColorStop(0.62, '#162133'); g.addColorStop(1, '#261b11');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });

  make(scene, 'silo', 130, 380, (c) => {
    const x = 7, y = 36, w = 116, h = 340;
    const sg = c.createLinearGradient(x, y, x + w, y);
    sg.addColorStop(0, '#121a27'); sg.addColorStop(0.35, '#233146');
    sg.addColorStop(0.85, '#141d2b'); sg.addColorStop(1, '#0c1119');
    c.fillStyle = sg; c.fillRect(x, y, w, h);
    c.fillStyle = '#1e293b';
    c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w * 0.5, y - 30); c.lineTo(x + w + 6, y); c.closePath(); c.fill();
    c.fillStyle = 'rgba(251,191,36,0.14)'; c.fillRect(x + w * 0.36, y + 36, w * 0.28, 34);
  });

  // Boden-Kachel je Getreideart: 96 x 121 (6 px Kante + 115 px Körnerschicht)
  GRAINS.forEach((gr, gi) => {
    make(scene, `ground_${gi}`, 96, 121, (c, w, h) => {
      c.fillStyle = gr.bevel; c.fillRect(0, 0, w, 6);
      const g = c.createLinearGradient(0, 6, 0, h);
      g.addColorStop(0, gr.top); g.addColorStop(0.28, gr.mid); g.addColorStop(1, gr.deep);
      c.fillStyle = g; c.fillRect(0, 6, w, h - 6);
      c.fillStyle = gr.kernel;
      for (let kx = 0; kx < w; kx += 12) {
        const ky = 6 + Math.sin((kx / w) * TAU) * gr.wave;
        c.beginPath(); c.ellipse(kx + 4, ky, 4.5, 2.2, 0.2, 0, TAU); c.fill();
      }
    });
  });
}

// -------------------------------------------------------------- Hindernisse
const PAD = 4;

function palletTex(scene, w, h) {
  const key = `pallet_${w}_${h}`;
  const d = 10, top = 7;
  make(scene, key, w + d + PAD * 2, h + top + PAD * 2, (c) => {
    c.translate(PAD, PAD + top);
    c.fillStyle = '#d99b52';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(d, -d * 0.7); c.lineTo(w + d, -d * 0.7); c.lineTo(w, 0); c.closePath(); c.fill();
    c.fillStyle = '#b47435'; c.fillRect(0, 0, w, 7);
    c.strokeStyle = '#5c3712'; c.lineWidth = 1.5; c.strokeRect(0, 0, w, 7);
    c.fillStyle = '#8f5824';
    for (const bx of [4, w * 0.5 - 7, w - 18]) { c.fillRect(bx, 7, 14, h - 7); c.strokeRect(bx, 7, 14, h - 7); }
  });
  return { key, offY: top };
}

function bigbagTex(scene, w, h, color) {
  const key = `bigbag_${color.replace('#', '')}_${w}_${h}`;
  const top = 12;
  make(scene, key, w + PAD * 2, h + top + PAD * 2, (c) => {
    c.translate(PAD, PAD + top);
    c.strokeStyle = '#e2e8f0'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(8, 4); c.lineTo(4, -8); c.moveTo(w - 8, 4); c.lineTo(w - 4, -8); c.stroke();
    c.fillStyle = color;
    c.beginPath(); c.roundRect(0, 0, w, h, 8); c.fill();
    c.strokeStyle = '#475569'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = '#f59e0b'; c.strokeRect(9, 9, w - 18, h - 18);
  });
  return { key, offY: top };
}

function trailerTex(scene, w, h) {
  const key = `trailer_${w}_${h}`;
  const d = 10, top = 8, wheelR = 12;
  make(scene, key, w + d + 3 + PAD * 2, top + h + wheelR + PAD * 2, (c) => {
    c.translate(PAD, PAD + top);
    c.fillStyle = '#e2e8f0';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(d + 3, -d * 0.75); c.lineTo(w + d + 3, -d * 0.75); c.lineTo(w, 0); c.closePath(); c.fill();
    c.fillStyle = '#cbd5e1'; c.fillRect(0, 0, w, h - 10);
    c.strokeStyle = '#475569'; c.lineWidth = 2; c.strokeRect(0, 0, w, h - 10);
    c.fillStyle = '#1e293b'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center';
    c.fillText('JUDENAU LKW', w * 0.5, h * 0.45);
    for (const wx of [32, w - 26]) {
      c.fillStyle = '#0f172a'; c.beginPath(); c.arc(wx, h, wheelR, 0, TAU); c.fill();
      c.fillStyle = '#94a3b8'; c.beginPath(); c.arc(wx, h, 4.5, 0, TAU); c.fill();
    }
  });
  return { key, offY: top };
}

function cabTex(scene, w, h, color) {
  const key = `cab_${color.replace('#', '')}_${w}_${h}`;
  const top = 0, wheelR = 12;
  make(scene, key, w + PAD * 2, h + wheelR + PAD * 2, (c) => {
    c.translate(PAD, PAD);
    c.fillStyle = color;
    c.beginPath(); c.roundRect(0, 0, w, h - 10, [10, 14, 4, 4]); c.fill();
    c.strokeStyle = '#0f172a'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#bae6fd'; c.fillRect(8, 10, w - 16, 20); c.strokeRect(8, 10, w - 16, 20);
    c.fillStyle = '#0f172a'; c.beginPath(); c.arc(w * 0.55, h, wheelR, 0, TAU); c.fill();
    c.fillStyle = '#94a3b8'; c.beginPath(); c.arc(w * 0.55, h, 4.5, 0, TAU); c.fill();
  });
  return { key, offY: top };
}

// ------------------------------------------------------- Sammelobjekte/Ziele
function makeObjects(scene) {
  make(scene, 'coin', 24, 24, (c) => {                      // Euro-Münze
    const g = c.createRadialGradient(10, 9, 1, 12, 12, 10); g.addColorStop(0, '#fde68a'); g.addColorStop(1, '#f59e0b');
    c.fillStyle = g; c.beginPath(); c.arc(12, 12, 9.5, 0, TAU); c.fill();
    c.strokeStyle = '#fffbeb'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = '#b45309'; c.lineWidth = 1; c.beginPath(); c.arc(12, 12, 7, 0, TAU); c.stroke();
    c.fillStyle = '#92400e'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€', 12, 12.8);
  });
  make(scene, 'heart', 28, 26, (c) => {
    c.translate(14, 13);
    c.beginPath();
    c.moveTo(0, 10);
    c.bezierCurveTo(-16, -1, -9, -13, 0, -5);
    c.bezierCurveTo(9, -13, 16, -1, 0, 10);
    c.closePath();
    c.fillStyle = '#ef4444'; c.fill();
    c.strokeStyle = '#fde047'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.55)';
    c.beginPath(); c.ellipse(-5.5, -4, 2.6, 1.6, -0.6, 0, TAU); c.fill();
  });
  // Zieltor 54x78 (+ Rand für Beschriftung)
  make(scene, 'goal_gate', 66, 100, (c) => {
    c.translate(6, 20);
    c.fillStyle = 'rgba(16,185,129,0.46)';
    c.beginPath(); c.roundRect(6, 6, 42, 72, [22, 22, 2, 2]); c.fill();
    c.strokeStyle = '#fbbf24'; c.lineWidth = 3;
    c.beginPath(); c.roundRect(0, 0, 54, 78, [25, 25, 4, 4]); c.stroke();
    c.fillStyle = '#a7f3d0'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center';
    c.fillText('TOR', 27, -7);
  });
  // Prinzessin 54x78 (+ Platz oben für Krone & Beschriftung)
  make(scene, 'princess', 90, 120, (c) => {
    const cx = 45, by = 108;
    c.fillStyle = '#ec4899';
    c.beginPath(); c.moveTo(cx - 16, by); c.lineTo(cx - 8, by - 36); c.lineTo(cx + 8, by - 36); c.lineTo(cx + 16, by); c.closePath(); c.fill();
    c.fillStyle = '#fde68a'; c.beginPath(); c.arc(cx, by - 45, 10, 0, TAU); c.fill();
    c.fillStyle = '#facc15';
    c.beginPath(); c.moveTo(cx - 9, by - 53); c.lineTo(cx - 5, by - 63); c.lineTo(cx, by - 57); c.lineTo(cx + 5, by - 63); c.lineTo(cx + 9, by - 53); c.closePath(); c.fill();
    c.fillStyle = '#fda4af'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
    c.fillText('PRINZESSIN', cx, by - 78 + 8);
  });
}


// ------------------------------------------------------------------- Bosse
// Texturgröße 200x180, Ankerpunkt = Fußmitte (100,160). Gezeichnet für Blick nach rechts.
const BOSS_TEX = { w: 200, h: 180, ox: 100, oy: 160 };
const BOSS_POSES = ['windup', 'charge', 'jump', 'smash', 'stun'];

const BOSS_LOOKS = {
  // Huso: LKW-Fahrer – graue Haare, Schnurrbart, dicker Bauch, orange Warnweste, Schraubenschlüssel
  1: { body: '#2563eb', trim: '#fbbf24', legs: '#374151', skin: '#e8b88a', hat: 'grey',   hatColor: '#cbd5e1', weapon: 'wrench', belly: true, vest: '#f97316', brow: '#9ca3af' },
  2: { body: '#1d4ed8', trim: '#e5e7eb', legs: '#1f2937', skin: '#e8b88a', hat: 'helmet', hatColor: '#94a3b8', weapon: 'hammer' },
  3: { body: '#15803d', trim: '#fde047', legs: '#3f2b1a', skin: '#f1c58f', hat: 'hood',   hatColor: '#14532d', weapon: 'sack' },
  4: { body: '#7e22ce', trim: '#fbbf24', legs: '#1f1633', skin: '#d9a273', hat: 'horns',  hatColor: '#cbd5e1', weapon: 'axe' },
  5: { body: '#111827', trim: '#facc15', legs: '#0b0f1a', skin: '#f0c9a0', hat: 'crown',  hatColor: '#facc15', weapon: 'sword', cape: true }
};

function bossWeapon(c, kind, hx, hy, ang) {
  c.save(); c.translate(hx, hy); c.rotate(ang); c.lineCap = 'round';
  c.strokeStyle = kind === 'wrench' ? '#94a3b8' : '#78350f'; c.lineWidth = kind === 'wrench' ? 6 : 5;
  c.beginPath(); c.moveTo(-8, 0); c.lineTo(kind === 'sword' ? 6 : 46, 0); c.stroke();
  if (kind === 'wrench') {
    c.fillStyle = '#cbd5e1'; c.strokeStyle = '#475569'; c.lineWidth = 2;
    c.beginPath(); c.arc(54, 0, 11, 0, TAU); c.fill(); c.stroke();
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillRect(56, -4.5, 16, 9); c.restore();   // Maul
  } else if (kind === 'fork') {
    c.strokeStyle = '#cbd5e1'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(44, -9); c.lineTo(44, 9); c.moveTo(44, -9); c.lineTo(66, -9);
    c.moveTo(44, 0); c.lineTo(70, 0); c.moveTo(44, 9); c.lineTo(66, 9); c.stroke();
  } else if (kind === 'hammer') {
    c.fillStyle = '#9ca3af'; c.strokeStyle = '#374151'; c.lineWidth = 2;
    c.fillRect(40, -15, 24, 30); c.strokeRect(40, -15, 24, 30);
  } else if (kind === 'sack') {
    c.fillStyle = '#d6b57a'; c.strokeStyle = '#7c5a2b'; c.lineWidth = 2;
    c.beginPath(); c.arc(56, 0, 16, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(44, -10); c.lineTo(50, -16); c.lineTo(56, -10); c.stroke();
  } else if (kind === 'axe') {
    c.fillStyle = '#e5e7eb'; c.strokeStyle = '#475569'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(40, -3); c.lineTo(54, -24); c.lineTo(66, -6); c.lineTo(56, 16); c.lineTo(40, 6); c.closePath(); c.fill(); c.stroke();
  } else if (kind === 'sword') {
    c.strokeStyle = '#facc15'; c.lineWidth = 5; c.beginPath(); c.moveTo(6, -9); c.lineTo(6, 9); c.stroke();
    c.strokeStyle = 'rgba(253,224,71,0.55)'; c.lineWidth = 11; c.beginPath(); c.moveTo(8, 0); c.lineTo(82, 0); c.stroke();
    c.strokeStyle = '#f1f5f9'; c.lineWidth = 6; c.beginPath(); c.moveTo(8, 0); c.lineTo(82, 0); c.stroke();
  }
  c.restore();
}

// Kurze graue Haare: zackige Oberkante, M-förmige (zurückweichende) Haarlinie, Koteletten, Ohren.
// Bewusst unregelmäßig und ohne Umrandung, damit es nach Haaren aussieht und nicht nach einem Helm.
function drawGreyHair(c, hy, color, skin) {
  const R = 15.4;
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(-14.6, hy + 5);
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (1.0 + (i / n));                          // von links (π) über den Scheitel nach rechts (2π)
    const rr = R + (i % 2 ? 3.2 : 0.6) + ((i * 7) % 3) * 0.5;     // abwechselnd Spitzen und Ausbuchtungen
    c.lineTo(Math.cos(a) * rr, hy + Math.sin(a) * rr);
  }
  c.lineTo(14.6, hy + 5);
  c.lineTo(13.2, hy - 3.2); c.lineTo(8.8, hy - 8.4); c.lineTo(4.6, hy - 5.6); c.lineTo(0, hy - 9);
  c.lineTo(-4.6, hy - 5.6); c.lineTo(-8.8, hy - 8.4); c.lineTo(-13.2, hy - 3.2);                // Geheimratsecken
  c.closePath(); c.fill();
  c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.lineCap = 'round';                              // Haarsträhnen
  c.beginPath();
  for (const [x1, y1, x2, y2] of [[-11, -2, -13.5, -10], [-6, -9, -9, -15], [0, -10, 0.5, -17], [6, -9, 9.5, -15], [11, -2, 13.8, -10], [-14, 0, -14.5, 5], [14, 0, 14.5, 5]]) {
    c.moveTo(x1, hy + y1); c.lineTo(x2, hy + y2);
  }
  c.stroke();
  c.fillStyle = skin;                                                                              // Ohren
  c.beginPath(); c.arc(-15.6, hy + 3.5, 2.6, 0, TAU); c.arc(15.6, hy + 3.5, 2.6, 0, TAU); c.fill();
}

function drawBoss(c, look, scale, pose, frame) {
  const POSE = {
    walk:   { lean: 0,     sq: 0, hand: [38, -46],  ang: -0.9, left: [-34, -36] },
    windup: { lean: -0.08, sq: 6, hand: [26, -94],  ang: -2.2, left: [-24, -92] },
    charge: { lean: 0.15,  sq: 4, hand: [42, -50],  ang: -0.12, left: [-30, -44] },
    jump:   { lean: 0,     sq: 0, hand: [30, -98],  ang: -1.6, left: [-28, -96] },
    smash:  { lean: 0.12,  sq: 8, hand: [42, -14],  ang: 1.0,  left: [-26, -30] },
    stun:   { lean: 0.05,  sq: 10, hand: [30, -30], ang: 0.7,  left: [-30, -24] }
  }[pose];
  const swing = pose === 'walk' ? Math.sin((frame / 4) * TAU) * 10 : 0;
  const sq = POSE.sq;

  c.save();
  c.translate(BOSS_TEX.ox, BOSS_TEX.oy);
  c.scale(scale, scale);
  c.rotate(POSE.lean);
  c.lineCap = 'round'; c.lineJoin = 'round';

  if (look.cape) {                                   // Umhang (Arni)
    c.fillStyle = '#b91c1c'; c.strokeStyle = '#7f1d1d'; c.lineWidth = 2;
    const sway = pose === 'walk' ? Math.sin((frame / 4) * TAU) * 4 : 0;
    c.beginPath(); c.moveTo(-18, -62 + sq); c.lineTo(-48 + sway, -8); c.lineTo(-8, -4); c.lineTo(-6, -58 + sq); c.closePath(); c.fill(); c.stroke();
  }

  // Beine
  c.strokeStyle = look.legs; c.lineWidth = 14;
  c.beginPath();
  c.moveTo(-12, -28 + sq); c.lineTo(-12 + swing, -2);
  c.moveTo(12, -28 + sq); c.lineTo(12 - swing, -2);
  c.stroke();
  c.fillStyle = '#0f172a';
  c.fillRect(-20 + swing, -6, 17, 8); c.fillRect(4 - swing, -6, 17, 8);

  // linker Arm (hinten)
  c.strokeStyle = look.body; c.lineWidth = 11;
  c.beginPath(); c.moveTo(-22, -56 + sq); c.lineTo(POSE.left[0], POSE.left[1] + sq * 0.5); c.stroke();
  c.fillStyle = look.skin; c.beginPath(); c.arc(POSE.left[0], POSE.left[1] + sq * 0.5, 6, 0, TAU); c.fill();

  // Torso & Gürtel
  c.fillStyle = look.body; c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2;
  if (look.belly) {
    c.beginPath(); c.roundRect(-27, -66 + sq, 54, 40, 12); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(14, -40 + sq, 27, 22, 0, 0, TAU); c.fill(); c.stroke();          // Bauch ragt nach vorn
    c.fillStyle = look.vest; c.strokeStyle = 'rgba(0,0,0,0.35)';                                // Warnweste
    c.beginPath(); c.roundRect(-24, -64 + sq, 48, 36, 10); c.fill();
    c.beginPath(); c.ellipse(14, -40 + sq, 24, 19, 0, 0, TAU); c.fill();
    c.save();                                                                                    // Reflexstreifen
    c.beginPath(); c.roundRect(-24, -64 + sq, 48, 36, 10); c.ellipse(14, -40 + sq, 24, 19, 0, 0, TAU); c.clip();
    c.fillStyle = '#e5e7eb'; c.fillRect(-26, -54 + sq, 70, 4); c.fillRect(-26, -42 + sq, 70, 4);
    c.restore();
    c.fillStyle = '#111827'; c.fillRect(-25, -28 + sq, 50, 4);                                   // Gürtel unter dem Bauch
  } else {
    c.beginPath(); c.roundRect(-25, -66 + sq, 50, 44, 11); c.fill(); c.stroke();
    c.fillStyle = look.trim; c.fillRect(-25, -36 + sq, 50, 6);
    c.fillRect(-4, -38 + sq, 8, 10);
  }

  // Kopf
  const hy = -78 + sq + (pose === 'stun' ? 3 : 0);
  c.fillStyle = look.skin; c.beginPath(); c.arc(0, hy, 15, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 1.5; c.stroke();

  // Kopfbedeckung
  c.fillStyle = look.hatColor; c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2;
  if (look.hat === 'cap') {
    c.beginPath(); c.arc(0, hy - 1, 16, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillRect(2, hy - 3, 20, 5);
  } else if (look.hat === 'helmet') {
    c.beginPath(); c.arc(0, hy - 1, 17, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillRect(-2, hy - 16, 4, 20);
  } else if (look.hat === 'grey') {
    drawGreyHair(c, hy, look.hatColor, look.skin);
  } else if (look.hat === 'hood') {
    c.beginPath(); c.arc(0, hy, 19, Math.PI * 0.9, Math.PI * 2.1); c.closePath(); c.fill(); c.stroke();
  } else if (look.hat === 'horns') {
    c.beginPath(); c.arc(0, hy - 1, 17, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f5f5f4';
    c.beginPath(); c.moveTo(-14, hy - 8); c.lineTo(-28, hy - 28); c.lineTo(-8, hy - 14); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(14, hy - 8); c.lineTo(28, hy - 28); c.lineTo(8, hy - 14); c.closePath(); c.fill(); c.stroke();
  } else if (look.hat === 'crown') {
    c.beginPath(); c.moveTo(-15, hy - 10); c.lineTo(-15, hy - 28); c.lineTo(-7, hy - 18); c.lineTo(0, hy - 31);
    c.lineTo(7, hy - 18); c.lineTo(15, hy - 28); c.lineTo(15, hy - 10); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ef4444'; c.beginPath(); c.arc(0, hy - 16, 3, 0, TAU); c.fill();
  }

  // Gesicht (böser Blick)
  const angry = pose === 'windup' || pose === 'charge';
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(-6, hy + 1, 3.6, 0, TAU); c.arc(6, hy + 1, 3.6, 0, TAU); c.fill();
  c.fillStyle = look.cape || angry ? '#dc2626' : '#111827';
  c.beginPath(); c.arc(-5, hy + 1, 1.9, 0, TAU); c.arc(7, hy + 1, 1.9, 0, TAU); c.fill();
  c.strokeStyle = look.brow || '#111827'; c.lineWidth = look.brow ? 3 : 2.2;
  c.beginPath(); c.moveTo(-11, hy - 6); c.lineTo(-2, hy - 2); c.moveTo(11, hy - 6); c.lineTo(2, hy - 2); c.stroke();
  if (look.hat === 'grey') {                                                  // grauer Schnurrbart
    c.fillStyle = '#d1d5db'; c.beginPath(); c.ellipse(0, hy + 5, 7, 2.6, 0, 0, TAU); c.fill();
  }
  c.beginPath();
  if (pose === 'stun') { c.moveTo(-4, hy + 9); c.quadraticCurveTo(0, hy + 5, 4, hy + 9); }
  else { c.moveTo(-5, hy + 8); c.lineTo(5, hy + 8); }
  c.stroke();

  // rechter Arm + Waffe (vorn)
  const hx = POSE.hand[0], hyy = POSE.hand[1] + sq * 0.5;
  c.strokeStyle = look.body; c.lineWidth = 12;
  c.beginPath(); c.moveTo(22, -56 + sq); c.lineTo(hx, hyy); c.stroke();
  bossWeapon(c, look.weapon, hx, hyy, POSE.ang);
  c.fillStyle = look.skin; c.beginPath(); c.arc(hx, hyy, 7, 0, TAU); c.fill();

  if (pose === 'stun') {                             // Sternchen bei Betäubung
    c.fillStyle = '#fde047'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center';
    c.fillText('★', -16, hy - 24); c.fillText('★', 10, hy - 30); c.fillText('★', 24, hy - 20);
  }
  c.restore();
}

function makeBossTextures(scene) {
  for (const def of Object.values(BOSS_DEFS)) {
    const look = BOSS_LOOKS[def.tier];
    for (let f = 0; f < 4; f++) {
      make(scene, `boss${def.tier}_walk_${f}`, BOSS_TEX.w, BOSS_TEX.h, (c) => drawBoss(c, look, def.scale, 'walk', f));
    }
    for (const pose of BOSS_POSES) {
      make(scene, `boss${def.tier}_${pose}_0`, BOSS_TEX.w, BOSS_TEX.h, (c) => drawBoss(c, look, def.scale, pose, 0));
    }
  }

  // Projektile
  make(scene, 'proj_sack', 28, 28, (c) => {
    c.translate(14, 14);
    c.fillStyle = '#d6b57a'; c.strokeStyle = '#7c5a2b'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 2, 11, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-6, -7); c.lineTo(0, -12); c.lineTo(6, -7); c.stroke();
  });
  make(scene, 'proj_wave', 44, 30, (c) => {
    const g = c.createLinearGradient(0, 30, 0, 0);
    g.addColorStop(0, 'rgba(250,204,21,0.95)'); g.addColorStop(1, 'rgba(250,204,21,0.15)');
    c.fillStyle = g;
    c.beginPath(); c.moveTo(2, 28); c.quadraticCurveTo(8, 6, 22, 2); c.quadraticCurveTo(36, 6, 42, 28); c.closePath(); c.fill();
    c.strokeStyle = '#fff7ae'; c.lineWidth = 2; c.stroke();
  });
  make(scene, 'barrier', 8, 64, (c) => {
    for (let y = 0; y < 64; y += 16) { c.fillStyle = (y / 16) % 2 ? '#111827' : '#dc2626'; c.fillRect(0, y, 8, 16); }
  });
}


// ------------------------------------------------------------ Husos LKW
// Texturgröße 240x110, Boden bei y = 100, LKW-Körper bei x 20..220 (Trefferbox 200 x 66).
// Zwei Varianten, damit die Schrift in beide Fahrtrichtungen lesbar bleibt: huso_truck_r / huso_truck_l.
const TRUCK_TEX = { w: 240, h: 110, offX: 20, offY: 100 };

function drawHusoTruckBody(c) {                    // Blick nach rechts (Fahrerhaus vorn rechts)
  const font = '"Trebuchet MS","Segoe UI",sans-serif';
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(120, 100, 106, 5, 0, 0, TAU); c.fill();   // Schatten
  c.fillStyle = '#374151'; c.fillRect(24, 84, 194, 8);                                                    // Chassis

  // Koffer-Aufbau (weiß)
  const gb = c.createLinearGradient(0, 34, 0, 86); gb.addColorStop(0, '#ffffff'); gb.addColorStop(1, '#d1d5db');
  c.fillStyle = gb; c.strokeStyle = '#64748b'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(20, 34, 138, 52, [6, 4, 2, 2]); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(148,163,184,0.55)'; c.lineWidth = 1;
  for (let x = 43; x < 158; x += 23) { c.beginPath(); c.moveTo(x, 36); c.lineTo(x, 84); c.stroke(); }     // Sicken
  c.fillStyle = '#1d4ed8'; c.fillRect(21, 64, 136, 4.5);                                                  // Firmenfarben
  c.fillStyle = '#dc2626'; c.fillRect(21, 69.5, 136, 2.5);

  // Fahrerhaus (weiß)
  const gc = c.createLinearGradient(0, 46, 0, 86); gc.addColorStop(0, '#ffffff'); gc.addColorStop(1, '#cbd5e1');
  c.fillStyle = gc; c.strokeStyle = '#64748b'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(158, 86); c.lineTo(158, 52); c.quadraticCurveTo(160, 46, 170, 46); c.lineTo(196, 46);
  c.lineTo(214, 62); c.lineTo(220, 66); c.lineTo(220, 86); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(164, 52); c.lineTo(194, 52); c.lineTo(208, 65); c.lineTo(164, 65); c.closePath();
  c.fillStyle = '#1e3a8a'; c.fill(); c.strokeStyle = '#475569'; c.lineWidth = 1.5; c.stroke();
  c.strokeStyle = 'rgba(191,219,254,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(168, 63); c.lineTo(176, 54); c.stroke();
  c.strokeStyle = '#94a3b8'; c.lineWidth = 1; c.beginPath(); c.moveTo(184, 66); c.lineTo(184, 85); c.stroke();   // Tür
  c.fillStyle = '#94a3b8'; c.fillRect(186, 70, 7, 2.5);                                                          // Griff

  // Huso am Steuer (blickt nach vorn, graue Haare, Schnurrbart)
  c.save(); c.beginPath(); c.moveTo(164, 52); c.lineTo(194, 52); c.lineTo(208, 65); c.lineTo(164, 65); c.closePath(); c.clip();
  c.fillStyle = '#f97316'; c.beginPath(); c.arc(176, 70, 11, Math.PI, 0); c.fill();                    // Warnweste
  c.fillStyle = '#e8b88a'; c.beginPath(); c.arc(180, 58.5, 6.5, 0, TAU); c.fill();                      // Gesicht
  c.save(); c.translate(180, 58.5); c.scale(0.43, 0.43); drawGreyHair(c, 0, '#cbd5e1', '#e8b88a'); c.restore();     // graue Haare (klein)
  c.fillStyle = '#d1d5db'; c.beginPath(); c.ellipse(184, 61.5, 3.2, 1.3, 0, 0, TAU); c.fill();           // Schnurrbart
  c.fillStyle = '#111827'; c.beginPath(); c.arc(183, 58, 1, 0, TAU); c.fill();
  c.strokeStyle = '#9ca3af'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(181, 55.6); c.lineTo(185.5, 56.6); c.stroke();
  c.restore();

  // Scheinwerfer, Kühlergrill, Stoßstange
  const hl = c.createRadialGradient(219, 74, 1, 219, 74, 13); hl.addColorStop(0, 'rgba(254,249,195,0.95)'); hl.addColorStop(1, 'rgba(254,249,195,0)');
  c.fillStyle = hl; c.beginPath(); c.arc(219, 74, 13, 0, TAU); c.fill();
  c.fillStyle = '#fef9c3'; c.fillRect(215, 71, 5, 7);
  c.fillStyle = '#374151'; c.fillRect(210, 80, 11, 8);
  c.fillStyle = '#ef4444'; c.fillRect(20, 48, 3, 11);                                                    // Rücklicht
  c.fillStyle = '#374151'; c.fillRect(14, 84, 9, 8);                                                     // Heckstoßstange

  // Auspuff hinter dem Fahrerhaus
  c.fillStyle = '#cbd5e1'; c.strokeStyle = '#64748b'; c.lineWidth = 1.2; c.fillRect(151, 28, 6, 26); c.strokeRect(151, 28, 6, 26);

  // Kennzeichen (Form; Text folgt im zweiten Durchgang, damit er nicht gespiegelt wird)
  c.fillStyle = '#f8fafc'; c.strokeStyle = '#111827'; c.lineWidth = 1.5;
  c.beginPath(); c.roundRect(96, 73, 52, 12.5, 2); c.fill(); c.stroke();
  c.fillStyle = '#1d4ed8'; c.beginPath(); c.roundRect(96, 73, 8, 12.5, [2, 0, 0, 2]); c.fill();
  c.fillStyle = '#fde047';
  for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU; c.beginPath(); c.arc(100 + Math.cos(a) * 2.4, 79.25 + Math.sin(a) * 2.4, 0.6, 0, TAU); c.fill(); }

  // Räder (zwei hinten, eins vorn)
  for (const wx of [48, 72, 190]) {
    c.fillStyle = '#111827'; c.beginPath(); c.arc(wx, 87, 15, 0, TAU); c.fill();
    c.fillStyle = '#0b0f1a'; c.beginPath(); c.arc(wx, 87, 13, 0, TAU); c.fill();
    c.fillStyle = '#d1d5db'; c.beginPath(); c.arc(wx, 87, 7.5, 0, TAU); c.fill();
    c.strokeStyle = '#6b7280'; c.lineWidth = 1.3;
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; c.beginPath(); c.moveTo(wx, 87); c.lineTo(wx + Math.cos(a) * 7, 87 + Math.sin(a) * 7); c.stroke(); }
    c.fillStyle = '#6b7280'; c.beginPath(); c.arc(wx, 87, 2.4, 0, TAU); c.fill();
  }
}

function drawHusoTruckText(c, facing) {            // Schrift immer lesbar (nicht gespiegelt)
  const font = '"Trebuchet MS","Segoe UI",sans-serif';
  const mx = (x) => (facing > 0 ? x : TRUCK_TEX.w - x);
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#1e3a8a'; c.font = `bold 15px ${font}`; c.fillText('Huso Islamovic', mx(89), 44.5);
  c.fillStyle = '#b91c1c'; c.font = `bold 14px ${font}`; c.fillText('Transporte', mx(89), 58);
  const plate = 'EU 797 BX';                                                   // Kennzeichen am Heck
  let fs = 9; c.font = `bold ${fs}px ${font}`;
  while (c.measureText(plate).width > 40 && fs > 5.5) { fs -= 0.5; c.font = `bold ${fs}px ${font}`; }
  c.fillStyle = '#111827'; c.fillText(plate, mx(126.5), 79.6);
}

function makeHusoTruck(scene) {
  make(scene, 'huso_truck_r', TRUCK_TEX.w, TRUCK_TEX.h, (c) => { drawHusoTruckBody(c); drawHusoTruckText(c, 1); });
  make(scene, 'huso_truck_l', TRUCK_TEX.w, TRUCK_TEX.h, (c) => {
    c.save(); c.translate(TRUCK_TEX.w, 0); c.scale(-1, 1); drawHusoTruckBody(c); c.restore();
    drawHusoTruckText(c, -1);
  });
  make(scene, 'proj_tire', 34, 34, (c) => {
    c.translate(17, 17);
    c.fillStyle = '#111827'; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill();
    c.strokeStyle = '#374151'; c.lineWidth = 2;
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); c.stroke(); }
    c.fillStyle = '#9ca3af'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill();
    c.strokeStyle = '#4b5563'; c.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); c.stroke(); }
    c.fillStyle = '#374151'; c.beginPath(); c.arc(0, 0, 2.5, 0, TAU); c.fill();
  });
}

// ---------------------------------------------------------- Händler & Gewehr
// Händlerstand 160x140, Boden bei y = 136 (Ankerpunkt: Mitte unten).
const SHOP_TEX = { w: 160, h: 140, groundY: 136 };

function drawShop(c) {
  const font = '"Trebuchet MS","Segoe UI",sans-serif';
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(80, 136, 68, 5, 0, 0, TAU); c.fill();

  // Pfosten + Rückwand
  c.fillStyle = '#78350f'; c.fillRect(14, 40, 7, 96); c.fillRect(139, 40, 7, 96);
  c.fillStyle = '#1f2937'; c.fillRect(21, 44, 118, 62);
  c.fillStyle = '#374151'; c.fillRect(21, 70, 118, 4);                                    // Regalbrett
  for (const [x, col] of [[28, '#ef4444'], [38, '#3b82f6'], [48, '#22c55e'], [112, '#a855f7'], [122, '#f59e0b']]) {
    c.fillStyle = col; c.fillRect(x, 58, 7, 12);                                          // Waren im Regal
  }

  // Händler (hinter dem Tresen): Schürze, Kopf, Hut, Bart
  c.fillStyle = '#f1f5f9'; c.fillRect(60, 72, 40, 30);                                    // Hemd
  c.fillStyle = '#15803d'; c.beginPath(); c.roundRect(64, 76, 32, 30, 5); c.fill();       // Schürze
  c.strokeStyle = '#14532d'; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = '#f0c9a0'; c.beginPath(); c.arc(80, 60, 13, 0, TAU); c.fill();            // Kopf
  c.fillStyle = '#78350f'; c.beginPath(); c.ellipse(80, 66, 10, 6, 0, 0, TAU); c.fill();  // Bart
  c.fillStyle = '#f0c9a0'; c.beginPath(); c.ellipse(80, 63, 5, 2.6, 0, 0, TAU); c.fill(); // Mund-Bereich
  c.strokeStyle = '#7f1d1d'; c.lineWidth = 1.3; c.beginPath(); c.arc(80, 62.6, 3.2, 0.2, Math.PI - 0.2); c.stroke();   // Lächeln
  c.fillStyle = '#111827'; c.beginPath(); c.arc(74.5, 56, 1.6, 0, TAU); c.arc(85.5, 56, 1.6, 0, TAU); c.fill();       // Augen
  c.fillStyle = 'rgba(239,68,68,0.35)'; c.beginPath(); c.arc(70, 61, 3, 0, TAU); c.arc(90, 61, 3, 0, TAU); c.fill();  // Wangen
  c.fillStyle = '#7c2d12'; c.beginPath(); c.ellipse(80, 50, 19, 4.5, 0, 0, TAU); c.fill();                           // Hutkrempe
  c.beginPath(); c.roundRect(68, 36, 24, 15, [8, 8, 2, 2]); c.fill();                                                  // Hut
  c.fillStyle = '#fbbf24'; c.fillRect(68, 46, 24, 3.5);                                                                // Hutband
  c.fillStyle = '#ef4444'; c.beginPath(); c.moveTo(90, 44); c.quadraticCurveTo(100, 34, 98, 28); c.quadraticCurveTo(95, 36, 88, 42); c.fill();   // Feder

  // Tresen
  c.fillStyle = '#a16207'; c.fillRect(12, 102, 136, 34);
  c.strokeStyle = '#713f12'; c.lineWidth = 1.5;
  for (const x of [46, 80, 114]) { c.beginPath(); c.moveTo(x, 104); c.lineTo(x, 135); c.stroke(); }
  c.fillStyle = '#ca8a04'; c.fillRect(8, 95, 144, 9); c.strokeRect(8, 95, 144, 9);

  // Waren auf dem Tresen: Gewehr, Stiefel, Schwert
  c.fillStyle = '#92400e'; c.fillRect(20, 90, 14, 5);                                    // Gewehr-Schaft
  c.fillStyle = '#94a3b8'; c.fillRect(32, 91, 26, 3); c.fillStyle = '#cbd5e1'; c.fillRect(34, 94, 18, 2);
  c.fillStyle = '#7c2d12'; c.beginPath(); c.roundRect(106, 82, 9, 13, [2, 2, 0, 0]); c.fill(); c.fillRect(106, 91, 15, 4);   // Stiefel
  c.beginPath(); c.roundRect(122, 82, 9, 13, [2, 2, 0, 0]); c.fill(); c.fillRect(122, 91, 15, 4);
  c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(66, 94); c.lineTo(100, 84); c.stroke();           // Schwert
  c.strokeStyle = '#facc15'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(70, 87.5); c.lineTo(72.5, 93); c.stroke();

  // Markise (rot-weiß gestreift, Wellenkante)
  const n = 10, w = 148 / n;
  for (let i = 0; i < n; i++) {
    const x = 6 + i * w; c.fillStyle = i % 2 ? '#f8fafc' : '#dc2626';
    c.fillRect(x, 22, w, 16); c.beginPath(); c.arc(x + w / 2, 38, w / 2, 0, Math.PI); c.fill();
  }
  c.strokeStyle = '#7f1d1d'; c.lineWidth = 1.3; c.strokeRect(6, 22, 148, 16);

  // Schild
  c.fillStyle = '#78350f'; c.beginPath(); c.roundRect(48, 2, 64, 20, 4); c.fill();
  c.fillStyle = '#fde68a'; c.font = `bold 14px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHOP', 80, 12.5);
}

function makeShopTextures(scene) {
  make(scene, 'shop', SHOP_TEX.w, SHOP_TEX.h, drawShop);
  make(scene, 'rifle', 44, 16, (c) => {                         // Gewehr-Overlay (zeigt nach rechts)
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = '#7c2d12'; c.beginPath(); c.moveTo(1, 5); c.lineTo(14, 4); c.lineTo(16, 10); c.lineTo(8, 13); c.lineTo(1, 11); c.closePath(); c.fill();   // Schaft
    c.fillStyle = '#94a3b8'; c.fillRect(14, 4.5, 28, 3.2);                                                                                                  // Lauf
    c.fillStyle = '#cbd5e1'; c.fillRect(14, 8.5, 20, 3); c.strokeStyle = '#64748b'; c.lineWidth = 1; c.strokeRect(14, 8.5, 20, 3);                          // Luftzylinder
    c.fillStyle = '#334155'; c.fillRect(20, 1, 10, 3.2);                                                                                                    // Zielfernrohr
  });
  make(scene, 'proj_pellet', 18, 8, (c) => {                    // Kugel mit Leuchtspur (fliegt nach rechts)
    const g = c.createLinearGradient(0, 0, 18, 0); g.addColorStop(0, 'rgba(253,230,138,0)'); g.addColorStop(1, 'rgba(253,230,138,0.9)');
    c.fillStyle = g; c.fillRect(0, 2.5, 14, 3);
    c.fillStyle = '#fef3c7'; c.beginPath(); c.arc(14, 4, 3.2, 0, TAU); c.fill();
    c.strokeStyle = '#f59e0b'; c.lineWidth = 1; c.stroke();
  });
}

function generateAllTextures(scene) {
  makePlayerFrames(scene);
  makeEnemyFrames(scene);
  makeWorld(scene);
  makeObjects(scene);
  makeBossTextures(scene);
  makeHusoTruck(scene);
  makeShopTextures(scene);
  make(scene, 'tesla', TESLA_TEX.w, TESLA_TEX.h, drawTesla);
}

return { PJ_FRAMES, PJ_ORIGIN, ENEMY_FRAMES, TESLA_TEX, PAD, palletTex, bigbagTex, trailerTex, cabTex, BOSS_TEX, BOSS_POSES, TRUCK_TEX, SHOP_TEX, generateAllTextures };
})();

// ===== src/scenes/BootScene.js =====
__m["src/scenes/BootScene.js"] = (function () {
const { ASSETS } = __m["src/assets.js"];
const { generateAllTextures } = __m["src/textures.js"];

class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    for (const [key, url] of Object.entries(ASSETS.images)) this.load.image(key, url);
    for (const [key, s] of Object.entries(ASSETS.sheets)) {
      this.load.spritesheet(key, s.url, { frameWidth: s.frameWidth, frameHeight: s.frameHeight });
    }
  }

  create() {
    generateAllTextures(this);   // erzeugt Platzhalter nur für fehlende Schlüssel
    this.scene.start('Game');
  }
}

return { BootScene };
})();

// ===== src/boss.js =====
__m["src/boss.js"] = (function () {
// Boss-Kampf: Arena-Auslöser, Angriffsmuster, Projektile, Schaden & Tod.
// Reine Logik (kein Phaser). GameScene zeigt boss/projectiles nur an.
const { BOSS_DEFS, HUSO_TRUCK, BOSS_COINS } = __m["src/config.js"];

const GRAVITY = 1500;
const WINDUP = { charge: 0.7, slam: 0.55, throw: 0.5, summon: 0.9, tire: 0.55, truck: 0.7 };
// Zustände, in denen Huso im LKW sitzt (unverwundbar, Boss-Körper ausgeblendet)
const TRUCK_STATES = new Set(['truckBoard', 'truckRev', 'truckDrive', 'truckCrash']);

function makeBoss(levelNum, arena, groundY) {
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
function hitBoss(g, n = 1) {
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
  g.dropCoins(bx, b.y + b.h * 0.4, BOSS_COINS, { boss: true });  // Boss-Beute: 10 Münzen
  g.h.sound.levelClear();
  g.shake = 0.5;
  if (lv.shop) { lv.shop.active = true; g.h.shopAppear(lv.shop); }
  g.h.toast(tower ? `${b.name} besiegt! Die Prinzessin erscheint – rette sie!`
    : lv.shop ? `${b.name} besiegt! Sammle die Münzen – der Händler ist da!` : `${b.name} besiegt! Das Tor ist offen!`, 4600);
  g.h.boss({ visible: false });
  g.save();
  g.h.hud();
}

function updateBoss(g, dt, now) {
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

function updateProjectiles(g, dt) {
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

return { TRUCK_STATES, makeBoss, hitBoss, updateBoss, updateProjectiles };
})();

// ===== src/levels.js =====
__m["src/levels.js"] = (function () {
// Deterministischer Level-Generator (50 Level) – reine Daten, kein Rendering.
const { getGrainForLevel, BOSS_DEFS, SHOP_LEVELS } = __m["src/config.js"];
const { makeBoss } = __m["src/boss.js"];

function createRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildLevel(levelNum) {
  const lv = Math.max(1, Math.min(50, levelNum));
  const rng = createRng(91000 + lv * 2027);
  const grain = getGrainForLevel(lv);
  const diffScale = 1 + (lv - 1) * 0.022;

  // Logische 16:9-Bühnenhöhe = 540px (skaliert sauber auf jedes Handy-Display)
  const stageH = 540;
  const groundY = 425;
  const worldW = 1680 + Math.min(1850, (lv - 1) * 36);

  // Boden-Segmente mit Getreideschächten ab Level 3
  const segments = [];
  const pitCount = lv < 3 ? 0 : Math.min(6, 1 + Math.floor((lv - 1) / 7));
  let curX = 0;

  if (pitCount > 0) {
    const span = (worldW - 520) / pitCount;
    for (let i = 0; i < pitCount; i++) {
      const pStart = Math.floor(270 + i * span + span * 0.55);
      const pWidth = Math.min(98, 62 + Math.floor(lv * 0.55) + Math.floor(rng() * 12));
      if (pStart > curX + 115) {
        segments.push({ x1: Math.floor(curX), x2: pStart, y: groundY });
      }
      curX = pStart + pWidth;
    }
  }
  segments.push({ x1: Math.floor(curX), x2: worldW, y: groundY });

  // Gruben als eigene Liste (Lücken zwischen den Boden-Segmenten)
  const pits = [];
  for (let i = 0; i < segments.length - 1; i++) pits.push({ x1: segments[i].x2, x2: segments[i + 1].x1 });

  function isPit(x) {
    for (const seg of segments) {
      if (x >= seg.x1 && x <= seg.x2) return false;
    }
    return true;
  }

  const obstacles = [];
  const goalX = worldW - 155;

  // Einstiegs-Europalette
  obstacles.push({
    kind: 'pallet',
    x: 175,
    y: groundY - 24,
    w: 82,
    h: 24,
    oneWay: false,
    swayAmp: 0,
    swaySpeed: 0,
    baseX: 175
  });

  let xPos = 290;
  let idx = 1;
  const bagColors = ['#f8fafc', '#fef3c7', '#e0f2fe', '#fce7f3'];
  const truckColors = ['#dc2626', '#2563eb', '#d97706', '#059669', '#7c3aed'];

  while (xPos < goalX - 230) {
    const roll = rng();
    const rem = goalX - 170 - xPos;

    // Anlauf & Landefläche: Hindernisse nie direkt an/in einer Grube platzieren,
    // sonst wäre der Sprung über Grube + massiven Block unschaffbar.
    const reserve = roll < 0.35 ? 108 : (roll < 0.68 && rem > 160) ? 100 : rem > 235 ? 208 : 0;
    if (reserve > 0) {
      const clash = pits.find((pt) => xPos < pt.x2 + 120 && xPos + reserve > pt.x1 - 120);
      if (clash) { xPos = clash.x2 + 120; continue; }
    }

    if (roll < 0.35) {
      // Europaletten (einzeln & gestapelt)
      const pw = 84;
      const ph = 24;
      obstacles.push({
        kind: 'pallet',
        x: xPos,
        y: groundY - ph,
        w: pw,
        h: ph,
        oneWay: false,
        swayAmp: 0,
        swaySpeed: 0,
        baseX: xPos
      });

      if (lv >= 5 && rng() > 0.48) {
        obstacles.push({
          kind: 'pallet',
          x: xPos + 24,
          y: groundY - ph - 72,
          w: 78,
          h: 22,
          oneWay: true,
          swayAmp: 0,
          swaySpeed: 0,
          baseX: xPos + 24
        });
      }
      xPos += pw + 110 + Math.floor(rng() * 45);
    } else if (roll < 0.68 && rem > 160) {
      // Big Bag (stehend oder an Kran-Kette schwingend)
      const bw = 62;
      const bh = 64;
      const hanging = rng() > 0.44;
      const by = groundY - bh;   // alle Big Bags sind massive Blöcke am Boden ("hängende" schwingen nur an der Kette)
      const swayAmp = hanging && lv >= 2 ? 12 + Math.min(20, lv * 0.32) : 0;
      const swaySpeed = (1.3 + rng() * 1.1) * Math.min(1.5, 0.9 + lv * 0.012);

      obstacles.push({
        kind: 'bigbag',
        x: xPos,
        y: by,
        w: bw,
        h: bh,
        oneWay: false,
        hanging,
        swayAmp,
        swaySpeed,
        baseX: xPos,
        color: bagColors[idx++ % bagColors.length]
      });
      xPos += 155 + Math.floor(rng() * 50);
    } else if (rem > 235) {
      // 2.5D LKW (Ladefläche + Führerhaus + Räder)
      const totalW = 208;
      const cabW = 52;
      const trailerW = totalW - cabW;
      const trailerH = 62;
      const cabH = 84;
      const tCol = truckColors[idx++ % truckColors.length];

      obstacles.push({
        kind: 'truck',
        part: 'trailer',
        x: xPos,
        y: groundY - trailerH,
        w: trailerW,
        h: trailerH,
        oneWay: false,
        swayAmp: 0,
        swaySpeed: 0,
        baseX: xPos,
        cabColor: tCol
      });

      obstacles.push({
        kind: 'truck',
        part: 'cab',
        x: xPos + trailerW,
        y: groundY - cabH,
        w: cabW,
        h: cabH,
        oneWay: false,
        swayAmp: 0,
        swaySpeed: 0,
        baseX: xPos + trailerW,
        cabColor: tCol
      });
      xPos += totalW + 120 + Math.floor(rng() * 45);
    } else {
      xPos += 135;
    }
  }

  // Level 50: Königliche Getreidekammer mit Turm & Prinzessin
  const isFinale = lv === 50;
  let targetX = goalX;
  let targetY = groundY - 78;

  if (isFinale) {
    const towerX = worldW - 320;
    const towerStart = obstacles.length;
    obstacles.push({
      kind: 'truck',
      part: 'trailer',
      x: towerX,
      y: groundY - 64,
      w: 132,
      h: 64,
      oneWay: false,
      swayAmp: 0,
      swaySpeed: 0,
      baseX: towerX,
      cabColor: '#d97706'
    });
    obstacles.push({
      kind: 'bigbag',
      x: towerX + 32,
      y: groundY - 142,
      w: 62,
      h: 62,
      oneWay: true,
      hanging: true,
      swayAmp: 7,
      swaySpeed: 1.3,
      baseX: towerX + 32,
      color: '#fef3c7'
    });
    obstacles.push({
      kind: 'pallet',
      x: towerX + 108,
      y: groundY - 208,
      w: 112,
      h: 24,
      oneWay: true,
      swayAmp: 0,
      swaySpeed: 0,
      baseX: towerX + 108
    });
    for (let i = towerStart; i < obstacles.length; i++) obstacles[i].tower = true;   // erscheint erst nach dem Boss
    targetX = towerX + 164;
    targetY = groundY - 208 - 74;
  }

  // Gegner: Mäuse, Große Ratten & Sturzflug-Tauben
  const enemies = [];
  const enemyCount = Math.min(24, 2 + Math.floor(lv * 0.42));
  for (let i = 0; i < enemyCount; i++) {
    const ratio = (i + 0.75) / (enemyCount + 0.5);
    let ex = Math.max(300, Math.min(targetX - 130, Math.floor(280 + ratio * (targetX - 350))));
    if (isPit(ex)) continue;

    const r = rng();
    let type = 'mouse';
    if (lv === 1) {
      type = r < 0.6 ? 'mouse' : 'rat';
    } else if (lv < 4) {
      type = r < 0.42 ? 'mouse' : r < 0.82 ? 'rat' : 'pigeon';
    } else {
      type = r < 0.34 ? 'mouse' : r < 0.72 ? 'rat' : 'pigeon';
    }

    // Bodengegner nie in einem Hindernis starten lassen: nächste freie Stelle suchen
    if (type !== 'pigeon') {
      const ew = type === 'rat' ? 44 : 28;
      const blocked = (x) => {
        if (isPit(x) || isPit(x + ew)) return true;
        for (const o of obstacles) {
          if (o.oneWay) continue;
          const m = (o.swayAmp || 0) + 8;
          if (x + ew > o.baseX - m && x < o.baseX + o.w + m) return true;
        }
        return false;
      };
      let found = null;
      for (const off of [0, 40, -40, 80, -80, 120, -120, 170, -170, 230, -230]) {
        const cx = ex + off;
        if (cx > 220 && cx < targetX - 90 && !blocked(cx)) { found = cx; break; }
      }
      if (found === null) continue;
      ex = found;
    }

    const hpBonus = 1 + Math.floor((lv - 1) / 16);
    if (type === 'rat') {
      enemies.push({
        type: 'rat',
        label: 'Große Ratte',
        x: ex,
        y: groundY - 28,
        w: 44,
        h: 28,
        vx: (rng() > 0.5 ? 1 : -1) * 74 * diffScale,
        vy: 0,
        minX: Math.max(150, ex - 110),
        maxX: Math.min(worldW - 105, ex + 110),
        hp: 2 * hpBonus,
        facing: -1,
        phase: rng() * 6,
        flash: 0,
        alive: true
      });
    } else if (type === 'mouse') {
      enemies.push({
        type: 'mouse',
        label: 'Maus',
        x: ex,
        y: groundY - 18,
        w: 28,
        h: 18,
        vx: (rng() > 0.5 ? 1 : -1) * 112 * diffScale,
        vy: 0,
        minX: Math.max(150, ex - 120),
        maxX: Math.min(worldW - 105, ex + 120),
        hp: 1 * hpBonus,
        facing: -1,
        phase: rng() * 6,
        flash: 0,
        alive: true
      });
    } else {
      const flyY = groundY - 105 - Math.floor(rng() * 65);
      enemies.push({
        type: 'pigeon',
        label: 'Taube',
        x: ex,
        y: flyY,
        flyBaseY: flyY,
        w: 34,
        h: 24,
        vx: (rng() > 0.5 ? 1 : -1) * 86 * diffScale,
        vy: 0,
        minX: Math.max(170, ex - 130),
        maxX: Math.min(worldW - 105, ex + 130),
        hp: 1 * hpBonus,
        facing: -1,
        phase: rng() * 6,
        swoopCd: 1.5 + rng() * 2.8,
        swooping: false,
        flash: 0,
        alive: true
      });
    }
  }

  const pickups = [];
  const pCount = 4 + (lv % 4);
  for (let k = 0; k < pCount; k++) {
    let px = Math.floor(250 + ((k + 0.5) / pCount) * (targetX - 320));
    let py = groundY - (k % 2 === 0 ? 40 : 104);
    if (isPit(px)) {                       // nie über einer Grube liegen lassen (Herzen gehen nie verloren)
      let ok = null;
      for (const off of [30, -30, 60, -60, 100, -100, 150, -150]) {
        if (!isPit(px + off)) { ok = px + off; break; }
      }
      if (ok === null) continue;
      px = ok;
    }
    for (const o of obstacles) {           // nie in einem massiven Block: stattdessen auf dem Block
      if (o.oneWay) continue;
      const m = (o.swayAmp || 0) + 18;
      if (px > o.baseX - m && px < o.baseX + o.w + m && py > o.y - 16) py = Math.min(py, o.y - 36);
    }
    pickups.push({
      kind: k === pCount - 1 || (lv >= 10 && k === Math.floor(pCount / 2)) ? 'heart' : 'coin',
      x: px,
      y: py,
      r: 11,
      taken: false,
      bob: rng() * Math.PI * 2
    });
  }
  // Nur EINE Boden-Münze pro Level (die mittlere); mehr Geld gibt es durch Monster- und Boss-Beute.
  const coinList = pickups.filter((k) => k.kind === 'coin');
  const keepCoin = coinList[Math.floor(coinList.length / 2)];
  for (let i = pickups.length - 1; i >= 0; i--) if (pickups[i].kind === 'coin' && pickups[i] !== keepCoin) pickups.splice(i, 1);

  // ---- Boss-Arena am Levelende (Level 10/20/30/40 = Mini-Boss, Level 50 = End-Boss)
  const bossDef = BOSS_DEFS[lv];
  let arena = null;
  let boss = null;
  let shop = null;
  let finalW = worldW;
  if (bossDef) {
    const arenaW = lv === 50 ? 900 : 760;
    finalW = worldW + arenaW;
    segments[segments.length - 1].x2 = finalW;                 // durchgehend flacher Boden
    arena = { x1: worldW - 100, triggerX: worldW + 20, right: finalW - 50 };
    for (const o of obstacles) {
      if (o.tower) { o.x += arenaW; o.baseX += arenaW; o.disabled = true; }
    }
    targetX += arenaW;                                          // Tor / Prinzessin wandern ans Arena-Ende
    boss = makeBoss(lv, arena, groundY);
    if (SHOP_LEVELS.includes(lv)) shop = { x: targetX - 200, active: false };      // Händler erscheint nach dem Bosskampf
  }

  // Rüstung: Monster mit mehr HP als in der Ursprungsversion tragen sichtbar eine Rüstung.
  // Ursprungs-HP: Ratte 2, Maus 1, Taube 1. Die Rüstung hält, solange hp > baseHp.
  const armorTier = Math.min(3, Math.floor((lv - 1) / 16));      // 0 = keine, 1..3 = Eisen / Stahl / Gold-Schwarz
  for (const en of enemies) {
    en.speed = Math.abs(en.vx); en.knock = 0;
    en.baseHp = en.type === 'rat' ? 2 : 1;
    en.armorTier = armorTier;
  }

  return {
    levelNum: lv,
    grain,
    stageH,
    groundY,
    worldW: finalW,
    arena,
    boss,
    shop,
    segments,
    obstacles,
    enemies,
    pickups,
    goal: {
      x: targetX,
      y: targetY,
      w: 54,
      h: 78,
      isPrincess: isFinale,
      locked: Boolean(bossDef)
    },
    spawn: {
      x: 64,
      y: groundY - 50
    }
  };
}


return { buildLevel };
})();

// ===== src/input.js =====
__m["src/input.js"] = (function () {
// Gemeinsamer Eingabezustand: Tastatur + Touch-Buttons werden zusammengeführt.
const kb = { left: false, right: false, up: false, down: false, attack: false, shoot: false };
const touch = { left: false, right: false, up: false, down: false, attack: false, shoot: false };

function getInput() {
  return {
    left: kb.left || touch.left,
    right: kb.right || touch.right,
    up: kb.up || touch.up,
    down: kb.down || touch.down,
    attack: kb.attack || touch.attack,
    shoot: kb.shoot || touch.shoot
  };
}

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', Space: 'up',
  ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'attack', KeyK: 'attack', KeyZ: 'attack', KeyX: 'attack', Enter: 'attack',
  KeyF: 'shoot', KeyL: 'shoot'
};

function bindKeyboard({ onAttack, onReset, onUnlock, onInteract }) {
  window.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;   // z. B. Namenseingabe
    const act = KEYMAP[e.code];
    if (act || e.code === 'KeyR' || e.code === 'KeyE') e.preventDefault();
    onUnlock && onUnlock();
    if (act) {
      kb[act] = true;
      if (act === 'attack' && !e.repeat) onAttack && onAttack();
    }
    if (e.code === 'KeyR' && !e.repeat) onReset && onReset();
    if (e.code === 'KeyE' && !e.repeat) onInteract && onInteract();
  });
  window.addEventListener('keyup', (e) => {
    const act = KEYMAP[e.code];
    if (act) kb[act] = false;
  });
  window.addEventListener('blur', () => {
    for (const k of Object.keys(kb)) kb[k] = false;
  });
}

return { kb, touch, getInput, bindKeyboard };
})();

// ===== src/collide.js =====
__m["src/collide.js"] = (function () {
// Gemeinsame Kollision für Spieler UND Bodengegner – damit gilt für alle dieselbe Physik:
//  * Paletten, Big Bags, LKW-Anhänger und Führerhäuser sind massive Blöcke.
//  * Man kann nie seitlich durch oder vorbei laufen – man muss springen.
//  * Eine kleine Kanten-Hilfe gilt nur in der LUFT (Sprung knapp über die Kante),
//    nie beim Laufen am Boden.
//  * Plattformen (oneWay) sind nur von oben betretbar.
const LEDGE_ASSIST = 16;   // px, wie knapp ein Sprung über eine Kante noch "hochgezogen" wird

const overlaps = (b, o) =>
  b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y;

/** Nach horizontaler Bewegung aufrufen. Gibt zurück: 1 = Wand rechts, -1 = Wand links, 0 = frei. */
function resolveX(b, obstacles, assist = true) {
  let hit = 0;
  for (const o of obstacles) {
    if (o.oneWay || o.disabled || !overlaps(b, o)) continue;
    const penetration = b.y + b.h - o.y;          // wie tief ist der Fuß in der Oberkante
    if (assist && penetration <= LEDGE_ASSIST && b.vy > -150 && !b.onGround) {
      b.y = o.y - b.h;                            // knapp über die Kante gesprungen -> oben landen
      b.vy = 0;
      continue;
    }
    if (b.x + b.w / 2 < o.x + o.w / 2) { b.x = o.x - b.w; hit = 1; }
    else { b.x = o.x + o.w; hit = -1; }
  }
  return hit;
}

/** Nach vertikaler Bewegung aufrufen. Gibt das Hindernis zurück, auf dem gelandet wurde (oder null). */
function resolveY(b, obstacles, prevBottom, inset = 0) {
  let best = null;
  if (b.vy < 0) return null;
  for (const o of obstacles) {
    if (o.disabled) continue;
    const hOverlap = b.x + b.w - inset > o.x && b.x + inset < o.x + o.w;
    if (!hOverlap) continue;
    if (prevBottom <= o.y + 16 && b.y + b.h >= o.y && (!best || o.y < best.y)) best = o;
  }
  if (best) { b.y = best.y - b.h; b.vy = 0; }
  return best;
}

return { LEDGE_ASSIST, resolveX, resolveY };
})();

// ===== src/save.js =====
__m["src/save.js"] = (function () {
// Spielstand. Im Browser/PWA: localStorage. In einer Capacitor-App kann hier
// später das Preferences-Plugin eingehängt werden (nur diese Datei ändern).
const KEY_LV = 'pj_max_lv';
const KEY_SCORE = 'pj_score';

function loadSave() {
  let maxUnlocked = 1;
  let score = 0;
  try {
    const lv = parseInt(localStorage.getItem(KEY_LV) || '1', 10);
    if (lv >= 1 && lv <= 50) maxUnlocked = lv;
    const sc = parseInt(localStorage.getItem(KEY_SCORE) || '0', 10);
    if (sc >= 0) score = sc;
  } catch (_) {}
  return { maxUnlocked, score };
}

function writeSave(maxUnlocked, score) {
  try {
    localStorage.setItem(KEY_LV, String(maxUnlocked));
    localStorage.setItem(KEY_SCORE, String(Math.floor(score)));
  } catch (_) {}
}

return { loadSave, writeSave };
})();

// ===== src/logic.js =====
__m["src/logic.js"] = (function () {
// Spiellogik OHNE Phaser-Abhängigkeit: Physik, Kampf, Gegner-KI, Fortschritt.
// Das Rendering (scenes/GameScene.js) liest nur den Zustand und setzt Sprites.
const { MAX_LEVEL, CHEF, CHEF_CHANCE, SHOP, SWORD_REACH, RIFLE, ENEMY_COINS } = __m["src/config.js"];
const { buildLevel } = __m["src/levels.js"];
const { getInput } = __m["src/input.js"];
const { resolveX, resolveY } = __m["src/collide.js"];
const { updateBoss, updateProjectiles, hitBoss } = __m["src/boss.js"];
const { loadSave, writeSave } = __m["src/save.js"];

class GameLogic {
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

return { GameLogic };
})();

// ===== src/audio.js =====
__m["src/audio.js"] = (function () {
// Retro-Arcade-Sound per Web Audio API (keine Audiodateien nötig).
// Später: echte Sounds in assets/audio/ ablegen und hier ersetzen.
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.muted = !this.muted;
    if (!this.muted) this.unlock();
    return this.muted;
  }

  tone(f1, f2, dur, type = 'square', vol = 0.06, delay = 0) {
    const ctx = this.unlock();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, t0);
      if (f2 && f2 !== f1) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), t0 + dur);
      }
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    } catch (_) {}
  }

  noise(dur = 0.05, vol = 0.04, freq = 1600) {
    const ctx = this.unlock();
    if (!ctx) return;
    try {
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(freq, ctx.currentTime);

      const g = ctx.createGain();
      g.gain.setValueAtTime(vol, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);

      src.connect(filt);
      filt.connect(g);
      g.connect(ctx.destination);
      src.start();
    } catch (_) {}
  }

  step() {
    this.noise(0.035, 0.028, 1750 + Math.random() * 500);
  }

  jump() {
    this.tone(230, 560, 0.13, 'square', 0.06);
  }

  land() {
    this.tone(130, 50, 0.09, 'triangle', 0.06);
    this.noise(0.045, 0.03, 950);
  }

  slash() {
    this.noise(0.08, 0.075, 2600);
    this.tone(680, 200, 0.085, 'sawtooth', 0.055);
  }

  parry() {
    this.tone(1100, 1650, 0.09, 'triangle', 0.08);
    this.noise(0.05, 0.06, 3200);
  }

  hitEnemy(type) {
    if (type === 'mouse') {
      this.tone(940, 1450, 0.08, 'sine', 0.07);
    } else if (type === 'pigeon') {
      this.noise(0.1, 0.065, 1350);
      this.tone(360, 190, 0.09, 'triangle', 0.055);
    } else {
      this.tone(240, 85, 0.14, 'sawtooth', 0.075);
    }
  }

  hurt() {
    this.tone(200, 60, 0.24, 'sawtooth', 0.09);
    this.noise(0.12, 0.07, 620);
  }

  potion() {
    this.tone(523.25, 783.99, 0.11, 'square', 0.06);
    this.tone(783.99, 1046.5, 0.14, 'square', 0.06, 0.08);
  }

  levelClear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone(f, f * 1.01, 0.13, 'square', 0.065, idx * 0.08);
    });
  }

  victoryFanfare() {
    const notes = [
      { f: 523.25, d: 0.14, t: 0 },
      { f: 659.25, d: 0.14, t: 0.14 },
      { f: 783.99, d: 0.14, t: 0.28 },
      { f: 1046.5, d: 0.28, t: 0.42 },
      { f: 880.0, d: 0.14, t: 0.72 },
      { f: 1046.5, d: 0.45, t: 0.88 }
    ];
    notes.forEach((n) => this.tone(n.f, n.f, n.d, 'triangle', 0.085, n.t));
  }

  gameOver() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, f * 0.97, 0.24, 'sawtooth', 0.07, i * 0.22));
  }

  heart() {
    this.tone(659.25, 988, 0.1, 'triangle', 0.07);
    this.tone(988, 1318, 0.14, 'triangle', 0.07, 0.09);
  }

  roar() {
    this.tone(120, 50, 0.55, 'sawtooth', 0.09);
    this.noise(0.4, 0.06, 450);
  }

  warning() {
    [880, 660, 880, 660, 880].forEach((f, i) => this.tone(f, f, 0.16, 'square', 0.07, i * 0.2));
  }

  honk() {
    this.tone(392, 392, 0.4, 'sawtooth', 0.07);
    this.tone(494, 494, 0.4, 'sawtooth', 0.06);
    this.noise(0.6, 0.05, 700);
  }

  crash() {
    this.noise(0.2, 0.08, 400);
    this.tone(140, 60, 0.16, 'square', 0.05);
  }

  clang() {
    this.tone(1500, 1100, 0.07, 'triangle', 0.08);
    this.noise(0.04, 0.05, 4200);
  }

  armorBreak() {
    this.tone(900, 300, 0.18, 'triangle', 0.08);
    this.noise(0.12, 0.07, 2500);
  }

  shot() {
    this.tone(1300, 260, 0.09, 'square', 0.06);
    this.noise(0.05, 0.06, 3200);
  }

  empty() {
    this.tone(180, 150, 0.05, 'square', 0.05);
  }

  cash() {
    this.tone(1175, 1175, 0.07, 'triangle', 0.08);
    this.tone(1568, 1568, 0.16, 'triangle', 0.08, 0.07);
  }
}

return { SoundEngine };
})();

// ===== src/scenes/GameScene.js =====
__m["src/scenes/GameScene.js"] = (function () {
const { STAGE_H, GRAINS, hex } = __m["src/config.js"];
const { GameLogic } = __m["src/logic.js"];
const { SoundEngine } = __m["src/audio.js"];
const { bindKeyboard } = __m["src/input.js"];
const { PJ_FRAMES, PJ_ORIGIN, ENEMY_FRAMES, BOSS_TEX, TESLA_TEX, TRUCK_TEX, SHOP_TEX, PAD, palletTex, bigbagTex, trailerTex, cabTex } = __m["src/textures.js"];

const TAU = Math.PI * 2;

class GameScene extends Phaser.Scene {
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

return { GameScene };
})();

// ===== src/leaderboard.js =====
__m["src/leaderboard.js"] = (function () {
// Online-Bestenliste (Supabase REST-API, ohne Zusatzbibliothek).
// Zugangsdaten: leaderboard-config.js im Hauptordner. Tabelle: leaderboard/supabase.sql.
const NAME_KEY = 'pj_lb_name';
const submitted = new Set();          // Run-IDs, die schon eingetragen wurden (kein Doppel-Eintrag)

const cfg = () => window.PJ_LEADERBOARD || {};

function isConfigured() {
  const c = cfg();
  return Boolean(c.url && c.key);
}

// ---------------------------------------------------------------- Datenbank
function headers(extra) {
  const key = String(cfg().key);
  const h = Object.assign({ apikey: key }, extra || {});
  // Alte "anon"-Schlüssel sind JWTs und dürfen als Bearer mitgesendet werden;
  // neue "sb_publishable_…"-Schlüssel gehören NUR in den apikey-Header.
  if (key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  return h;
}

const endpoint = () => String(cfg().url).replace(/\/+$/, '') + '/rest/v1/scores';

async function call(url, opts) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(url, Object.assign({ signal: ctl.signal }, opts));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTop(sort = 'levels', limit = 20) {
  const order = sort === 'score' ? 'score.desc,levels.desc' : 'levels.desc,score.desc';
  const r = await call(`${endpoint()}?select=name,levels,score&order=${order}&limit=${limit}`, { headers: headers() });
  return r.json();
}

async function submitScore({ name, levels, score }) {
  await call(endpoint(), {
    method: 'POST',
    headers: headers({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
    body: JSON.stringify({ name, levels, score })
  });
}

/** Platz in der aktuellen Sortierung (1 = bester). null, wenn nicht ermittelbar. */
async function fetchRank(levels, score, sort) {
  try {
    const filter = sort === 'score'
      ? `score=gt.${score}`
      : `or=(levels.gt.${levels},and(levels.eq.${levels},score.gt.${score}))`;
    const r = await call(`${endpoint()}?select=id&${filter}&limit=1`, { headers: headers({ Prefer: 'count=exact' }) });
    const range = r.headers.get('content-range');          // z. B. "0-0/12" oder "*/0"
    const total = range ? parseInt(range.split('/')[1], 10) : NaN;
    return Number.isFinite(total) ? total + 1 : null;
  } catch (_) {
    return null;
  }
}

function cleanName(raw) {
  return String(raw || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
}

// ---------------------------------------------------------------- Oberfläche
const fmt = (n) => Number(n).toLocaleString('de-DE');

function ensureStyle() {
  if (document.getElementById('pjBoardCss')) return;
  const st = document.createElement('style');
  st.id = 'pjBoardCss';
  st.textContent = `
    #pjBoard { position: fixed; inset: 0; z-index: 60; background: rgba(2,6,23,0.9); display: flex; align-items: center; justify-content: center;
      padding: max(10px, env(safe-area-inset-top)) 10px max(10px, env(safe-area-inset-bottom));
      font: 600 14px/1.4 'Trebuchet MS','Segoe UI',system-ui,sans-serif; color: #e2e8f0; user-select: none; -webkit-user-select: none; }
    #pjBoard .panel { width: min(100%, 520px); max-height: 100%; display: flex; flex-direction: column; overflow: hidden; background: #0f172a; border: 2px solid #f5b942; border-radius: 18px; padding: 16px 18px; }
    #pjBoard .head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 0 8px; flex: none; }
    #pjBoard h2 { margin: 0; font-size: 20px; color: #fcd34d; }
    #pjBoard .run { background: #111c33; border: 1px solid #334155; border-radius: 12px; padding: 10px 12px; margin: 0 0 10px; }
    #pjBoard .run b { color: #fde68a; }
    #pjBoard .row { display: flex; gap: 8px; margin-top: 8px; }
    #pjBoard input { flex: 1; min-width: 0; font: 600 16px 'Trebuchet MS','Segoe UI',system-ui,sans-serif; padding: 9px 12px; border-radius: 10px; border: 2px solid #475569;
      background: #0b1220; color: #f8fafc; user-select: text; -webkit-user-select: text; }
    #pjBoard input:focus { outline: none; border-color: #f5b942; }
    #pjBoard button { font: 700 14px 'Trebuchet MS','Segoe UI',system-ui,sans-serif; border: 0; border-radius: 10px; padding: 9px 14px; cursor: pointer; }
    #pjBoard .go { background: #f59e0b; color: #0f172a; } #pjBoard .go:disabled { opacity: .5; }
    #pjBoard .sec { background: #1e293b; color: #e2e8f0; }
    #pjBoard .tabs { display: flex; gap: 6px; margin: 4px 0 8px; }
    #pjBoard .tabs button { flex: 1; background: #1e293b; color: #94a3b8; }
    #pjBoard .tabs button.on { background: #334155; color: #fde68a; box-shadow: inset 0 -3px 0 #f59e0b; }
    #pjBoard .list { flex: 1 1 auto; min-height: 110px; overflow: auto; border-radius: 10px; }
    #pjBoard .run, #pjBoard .tabs { flex: none; }
    @media (max-height: 480px) { #pjBoard .panel { padding: 10px 14px; } #pjBoard h2 { font-size: 17px; } #pjBoard .run { padding: 7px 10px; margin-bottom: 6px; } #pjBoard td { padding: 4px 8px; } #pjBoard .tabs { margin: 2px 0 6px; } }
    #pjBoard table { width: 100%; border-collapse: collapse; font-weight: 600; }
    #pjBoard th { text-align: left; color: #94a3b8; font-size: 12px; padding: 4px 8px; position: sticky; top: 0; background: #0f172a; }
    #pjBoard td { padding: 6px 8px; border-top: 1px solid #1e293b; }
    #pjBoard td.n, #pjBoard th.n { text-align: right; font-variant-numeric: tabular-nums; }
    #pjBoard tr.me td { background: rgba(245,185,66,0.18); color: #fde68a; }
    #pjBoard .msg { margin-top: 8px; color: #cbd5e1; min-height: 1.2em; }
    #pjBoard .msg.err { color: #fca5a5; } #pjBoard .msg.ok { color: #86efac; }
    #pjBoard .empty { padding: 18px 8px; text-align: center; color: #94a3b8; }`;
  document.head.appendChild(st);
}

function el(tag, props, children) {
  const n = document.createElement(tag);
  if (props) for (const k of Object.keys(props)) {
    if (k === 'text') n.textContent = props[k];
    else if (k === 'class') n.className = props[k];
    else n.setAttribute(k, props[k]);
  }
  for (const c of children || []) n.appendChild(c);
  return n;
}

/**
 * Öffnet die Bestenliste.
 * payload.entry (optional) = { id, levels, score, valid } -> Eintragen nach einem Run
 */
function openLeaderboard(game, payload) {
  if (!isConfigured() || document.getElementById('pjBoard')) return;
  ensureStyle();
  const entry = (payload && payload.entry) || null;
  let sort = 'levels';
  let me = null;                         // eigener Eintrag zum Hervorheben
  const events = game && game.events;
  if (events) events.emit('ui:modal', true);

  const root = el('div', { id: 'pjBoard' });
  const panel = el('div', { class: 'panel' });
  root.appendChild(panel);
  const close = el('button', { class: 'sec', type: 'button', text: '✕ Schließen' });
  panel.appendChild(el('div', { class: 'head' }, [el('h2', { text: '🏆 Bestenliste' }), close]));

  // ---- Eintragen
  const msg = el('div', { class: 'msg' });
  if (entry) {
    const box = el('div', { class: 'run' });
    const info = el('div');
    info.innerHTML = `Dein Run: <b>${entry.levels}</b> von 50 Level geschafft · <b>${fmt(entry.score)}</b> Punkte`;
    box.appendChild(info);

    if (!entry.valid) {
      box.appendChild(el('div', { class: 'msg', text: 'Dieser Run zählt nicht für die Bestenliste (er wurde über die Level-Auswahl gestartet, nicht bei Level 1).' }));
    } else if (entry.levels < 1) {
      box.appendChild(el('div', { class: 'msg', text: 'Schaffe mindestens 1 Level, um dich einzutragen.' }));
    } else if (submitted.has(entry.id)) {
      box.appendChild(el('div', { class: 'msg ok', text: 'Dieser Run ist schon eingetragen ✓' }));
    } else {
      let saved = '';
      try { saved = localStorage.getItem(NAME_KEY) || ''; } catch (_) {}
      const input = el('input', { type: 'text', maxlength: '16', placeholder: 'Dein Name', autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'done', 'aria-label': 'Dein Name' });
      input.value = saved;
      const go = el('button', { class: 'go', type: 'button', text: 'Eintragen' });
      const row = el('div', { class: 'row' }, [input, go]);
      box.appendChild(row);
      box.appendChild(msg);

      const doSubmit = async () => {
        const name = cleanName(input.value);
        if (!name) { msg.className = 'msg err'; msg.textContent = 'Bitte gib einen Namen ein.'; input.focus(); return; }
        go.disabled = true; msg.className = 'msg'; msg.textContent = 'Wird eingetragen …';
        try {
          await submitScore({ name, levels: entry.levels, score: Math.floor(entry.score) });
          submitted.add(entry.id);
          try { localStorage.setItem(NAME_KEY, name); } catch (_) {}
          me = { name, levels: entry.levels, score: Math.floor(entry.score) };
          const rank = await fetchRank(me.levels, me.score, sort);
          row.remove();
          msg.className = 'msg ok';
          msg.textContent = `Eingetragen als ${name}${rank ? ` – Platz ${rank}` : ''} ✓`;
          load();
        } catch (e) {
          go.disabled = false; msg.className = 'msg err';
          msg.textContent = 'Eintragen nicht möglich – bitte Verbindung prüfen und erneut versuchen.';
        }
      };
      go.addEventListener('click', doSubmit);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSubmit(); });
      setTimeout(() => { try { input.focus({ preventScroll: true }); } catch (_) {} }, 150);
    }
    panel.appendChild(box);
  }

  // ---- Liste
  const tabs = el('div', { class: 'tabs' });
  const tabLevel = el('button', { type: 'button', class: 'on', text: 'Nach Level' });
  const tabScore = el('button', { type: 'button', text: 'Nach Punkten' });
  tabs.append(tabLevel, tabScore);
  const list = el('div', { class: 'list' });
  panel.append(tabs, list);

  function render(rows) {
    list.textContent = '';
    if (!rows.length) { list.appendChild(el('div', { class: 'empty', text: 'Noch keine Einträge – sei der Erste!' })); return; }
    const t = el('table');
    t.appendChild(el('thead', null, [el('tr', null, [
      el('th', { text: '#' }), el('th', { text: 'Name' }), el('th', { class: 'n', text: 'Level' }), el('th', { class: 'n', text: 'Punkte' })
    ])]));
    const tb = el('tbody');
    let marked = false;
    rows.forEach((r, i) => {
      const mine = !marked && me && r.name === me.name && r.levels === me.levels && r.score === me.score;
      if (mine) marked = true;
      const medal = ['🥇', '🥈', '🥉'][i] || String(i + 1);
      tb.appendChild(el('tr', mine ? { class: 'me' } : null, [
        el('td', { text: medal }), el('td', { text: r.name }),
        el('td', { class: 'n', text: `${r.levels}/50` }), el('td', { class: 'n', text: fmt(r.score) })
      ]));
    });
    t.appendChild(tb);
    list.appendChild(t);
  }

  async function load() {
    list.textContent = '';
    list.appendChild(el('div', { class: 'empty', text: 'Lade Bestenliste …' }));
    try {
      render(await fetchTop(sort, 20));
    } catch (e) {
      list.textContent = '';
      const retry = el('button', { class: 'sec', type: 'button', text: 'Erneut versuchen' });
      retry.addEventListener('click', load);
      list.appendChild(el('div', { class: 'empty' }, [
        el('div', { text: 'Bestenliste gerade nicht erreichbar.' }), el('div', { style: 'margin-top:8px' }, [retry])
      ]));
    }
  }
  const setSort = (s) => {
    sort = s; tabLevel.classList.toggle('on', s === 'levels'); tabScore.classList.toggle('on', s === 'score'); load();
  };
  tabLevel.addEventListener('click', () => setSort('levels'));
  tabScore.addEventListener('click', () => setSort('score'));

  // ---- Schließen
  const onKey = (e) => { if (e.key === 'Escape') closeBoard(); };
  function closeBoard() {
    document.removeEventListener('keydown', onKey);
    root.remove();
    if (events) events.emit('ui:modal', false);
  }
  close.addEventListener('click', closeBoard);
  document.addEventListener('keydown', onKey);

  document.body.appendChild(root);
  load();
}

return { isConfigured, fetchTop, submitScore, fetchRank, cleanName, openLeaderboard };
})();

// ===== src/scenes/UIScene.js =====
__m["src/scenes/UIScene.js"] = (function () {
const { touch } = __m["src/input.js"];
const { MAX_LEVEL, getGrainForLevel } = __m["src/config.js"];
const { isConfigured } = __m["src/leaderboard.js"];

const FONT = "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";

class UIScene extends Phaser.Scene {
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

return { UIScene };
})();

// ===== src/install.js =====
__m["src/install.js"] = (function () {
// "Als App installieren": Banner für Handy-Browser (Android: 1 Tipp, iPhone: Anleitung).
// Erscheint nur auf Android/iOS im normalen Browser (nicht in der installierten App,
// nicht per Doppelklick/file://, nicht in der Capacitor-App) und höchstens alle 14 Tage.
const HIDE_KEY = 'pj_install_hide';
const HIDE_DAYS = 14;

const ua = navigator.userAgent || '';
const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(ua);
const iosNotSafari = isIOS && /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);

function isStandalone() {
  return (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches))
    || navigator.standalone === true;
}

function recentlyHidden() {
  try {
    const t = parseInt(localStorage.getItem(HIDE_KEY) || '0', 10);
    return t && Date.now() - t < HIDE_DAYS * 86400000;
  } catch (_) { return false; }
}

const SHARE_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';

function ensureStyle() {
  if (document.getElementById('pjInstallCss')) return;
  const st = document.createElement('style');
  st.id = 'pjInstallCss';
  st.textContent = `
    #pjInstall { position: fixed; z-index: 50; left: 50%; top: calc(env(safe-area-inset-top, 0px) + 62px); transform: translateX(-50%);
      width: min(92vw, 440px); background: rgba(10,15,26,0.96); border: 2px solid #f5b942; border-radius: 16px;
      padding: 14px 16px; color: #f1f5f9; font: 600 14px/1.45 'Trebuchet MS','Segoe UI',system-ui,sans-serif;
      box-shadow: 0 10px 30px rgba(0,0,0,0.6); user-select: none; -webkit-user-select: none; }
    #pjInstall h3 { margin: 0 0 6px; font-size: 16px; color: #fcd34d; }
    #pjInstall p { margin: 0 0 10px; color: #cbd5e1; font-weight: 500; }
    #pjInstall ol { margin: 0 0 10px; padding-left: 20px; color: #e2e8f0; font-weight: 500; }
    #pjInstall li { margin: 3px 0; }
    #pjInstall .row { display: flex; gap: 8px; justify-content: flex-end; }
    #pjInstall button { font: 700 14px 'Trebuchet MS','Segoe UI',system-ui,sans-serif; border: 0; border-radius: 10px; padding: 9px 14px; }
    #pjInstall .go { background: #f59e0b; color: #0f172a; }
    #pjInstall .no { background: #1e293b; color: #e2e8f0; }`;
  document.head.appendChild(st);
}

function showCard(html, buttons) {
  if (document.getElementById('pjInstall')) return;
  ensureStyle();
  const el = document.createElement('div');
  el.id = 'pjInstall';
  el.innerHTML = `${html}<div class="row"></div>`;
  const row = el.querySelector('.row');
  for (const b of buttons) {
    const btn = document.createElement('button');
    btn.className = b.cls; btn.textContent = b.label;
    btn.addEventListener('click', () => { if (b.hide) hide(true); if (b.fn) b.fn(); });
    row.appendChild(btn);
  }
  document.body.appendChild(el);
}

function hide(remember) {
  const el = document.getElementById('pjInstall');
  if (el) el.remove();
  if (remember) { try { localStorage.setItem(HIDE_KEY, String(Date.now())); } catch (_) {} }
}

function initInstall() {
  const isMobile = isIOS || isAndroid;
  const web = location.protocol === 'http:' || location.protocol === 'https:';
  const inNativeApp = Boolean(window.Capacitor);                 // in der Android-App kein Banner
  if (!isMobile || !web || inNativeApp || isStandalone() || recentlyHidden()) return;

  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    hide(false);
    showCard(
      '<h3>📲 Als App installieren</h3><p>Prince Of Judenau im Vollbild spielen – ohne Browserleiste, auch offline. Ein Tipp genügt.</p>',
      [
        { cls: 'no', label: 'Später', hide: true },
        { cls: 'go', label: 'Installieren', fn: async () => {
          hide(false);
          try { deferred.prompt(); await deferred.userChoice; } catch (_) {}
          deferred = null;
        } }
      ]
    );
  });
  window.addEventListener('appinstalled', () => hide(true));

  if (isIOS) {
    setTimeout(() => {
      showCard(
        `<h3>📲 Als App installieren</h3>
         <ol>
           <li>Tippe auf <b>Teilen</b> ${SHARE_ICON} (in Safari unten in der Leiste)</li>
           <li>Wähle <b>„Zum Home-Bildschirm"</b></li>
           <li>Tippe auf <b>„Hinzufügen"</b> – fertig!</li>
         </ol>
         ${iosNotSafari ? '<p>Fehlt der Menüpunkt, öffne diese Seite bitte in <b>Safari</b>.</p>' : ''}`,
        [{ cls: 'go', label: 'Verstanden', hide: true }]
      );
    }, 3500);
  } else {
    // Android: Falls der Browser kein Installations-Ereignis schickt (z. B. Firefox), kurze Anleitung zeigen
    setTimeout(() => {
      if (deferred) return;
      showCard(
        '<h3>📲 Als App installieren</h3><p>Tippe oben rechts auf <b>⋮</b> und wähle <b>„App installieren"</b> bzw. <b>„Zum Startbildschirm hinzufügen"</b>.</p>',
        [{ cls: 'go', label: 'OK', hide: true }]
      );
    }, 6000);
  }
}

return { initInstall };
})();

// ===== src/main.js =====
__m["src/main.js"] = (function () {
const { BootScene } = __m["src/scenes/BootScene.js"];
const { GameScene } = __m["src/scenes/GameScene.js"];
const { UIScene } = __m["src/scenes/UIScene.js"];
const { initInstall } = __m["src/install.js"];
const { openLeaderboard } = __m["src/leaderboard.js"];

// Das Spiel rendert in Gerätepixeln (scharf auf Retina/Handy-Displays, max. 2x);
// Phaser (Scale.FIT) skaliert das Canvas per CSS auf den Container.
const dpr = Math.min(window.devicePixelRatio || 1, 2);
const host = document.getElementById('game');

const cssSize = () => ({
  w: Math.max(2, host.clientWidth),
  h: Math.max(2, host.clientHeight)
});

const { w, h } = cssSize();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#070a10',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: Math.round(w * dpr),
    height: Math.round(h * dpr)
  },
  render: { antialias: true, roundPixels: false },
  input: { activePointers: 3 },
  loader: { imageLoadType: 'HTMLImageElement' },   // eigene PNGs laden auch per Doppelklick (file://)
  audio: { noAudio: true },        // Sound kommt aus src/audio.js (Web Audio)
  scene: [BootScene, GameScene, UIScene],
  callbacks: { preBoot: (g) => g.registry.set('dpr', dpr) }
});

window.__game = game;
game.events.on('lb:open', (payload) => openLeaderboard(game, payload));   // Bestenliste (HTML-Fenster)   // zum Debuggen in der Browser-Konsole

let ready = false;
game.events.once(Phaser.Core.Events.READY, () => { ready = true; onResize(); });

function onResize() {
  if (!ready) return;          // Phaser ist noch nicht vollständig gestartet
  const s = cssSize();
  game.scale.setGameSize(Math.round(s.w * dpr), Math.round(s.h * dpr));
  game.scale.refresh();
}
new ResizeObserver(onResize).observe(host);
window.addEventListener('orientationchange', () => setTimeout(onResize, 250));

// Installations-Hinweis auf Handys (Android: 1 Tipp, iPhone: Anleitung)
initInstall();

// Offline-Fähigkeit / Installation als App (PWA)
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

return {  };
})();

})();
