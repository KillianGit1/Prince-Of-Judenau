// Prozedurale Platzhalter-Texturen (Canvas 2D). Jede Textur wird nur erzeugt,
// wenn unter dem Schlüssel nicht schon ein echtes Bild aus assets.js geladen wurde.
import { GRAINS, BOSS_DEFS } from './config.js';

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
export const PJ_FRAMES = { idle: 4, run: 8, crouch: 2, slash: 4 };
export const PJ_ORIGIN = { x: 48, y: 8, w: 96, h: 64 };   // Ankerpunkt = Oberkante der Hitbox, Mitte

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

export const ENEMY_FRAMES = 8;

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
export const TESLA_TEX = { w: 200, h: 80, offX: 14, offY: 18 };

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
export const PAD = 4;

export function palletTex(scene, w, h) {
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

export function bigbagTex(scene, w, h, color) {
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

export function trailerTex(scene, w, h) {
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

export function cabTex(scene, w, h, color) {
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
export const BOSS_TEX = { w: 200, h: 180, ox: 100, oy: 160 };
export const BOSS_POSES = ['windup', 'charge', 'jump', 'smash', 'stun'];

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
export const TRUCK_TEX = { w: 240, h: 110, offX: 20, offY: 100 };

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
export const SHOP_TEX = { w: 160, h: 140, groundY: 136 };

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

export function generateAllTextures(scene) {
  makePlayerFrames(scene);
  makeEnemyFrames(scene);
  makeWorld(scene);
  makeObjects(scene);
  makeBossTextures(scene);
  makeHusoTruck(scene);
  makeShopTextures(scene);
  make(scene, 'tesla', TESLA_TEX.w, TESLA_TEX.h, drawTesla);
}
