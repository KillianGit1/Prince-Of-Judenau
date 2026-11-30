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

function makeEnemyFrames(scene) {
  for (let i = 0; i < ENEMY_FRAMES; i++) {
    const ph = (i / ENEMY_FRAMES) * TAU;

    make(scene, `rat_${i}`, 72, 44, (c) => {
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
    });

    make(scene, `mouse_${i}`, 56, 36, (c) => {
      c.translate(28, 18);
      const w = 28, h = 18;
      c.fillStyle = '#9ca3af';
      c.beginPath(); c.ellipse(0, 2, w * 0.42, h * 0.4, 0, 0, TAU); c.fill();
      c.fillStyle = '#f9a8d4';
      c.beginPath(); c.arc(w * 0.16, -6, 4.5, 0, TAU); c.fill();
      c.strokeStyle = '#f472b6'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(-w * 0.38, 3); c.lineTo(-w * 0.72, -2 + Math.cos(ph) * 3); c.stroke();
    });

    make(scene, `pigeon_${i}`, 64, 48, (c) => {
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
    });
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
  make(scene, 'coin', 24, 24, (c) => {
    c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(12, 12, 8, 0, TAU); c.fill();
    c.strokeStyle = '#fffbeb'; c.lineWidth = 1.5; c.stroke();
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
  1: { body: '#b91c1c', trim: '#fbbf24', legs: '#1e3a8a', skin: '#fcd34d', hat: 'cap',    hatColor: '#7f1d1d', weapon: 'fork' },
  2: { body: '#1d4ed8', trim: '#e5e7eb', legs: '#1f2937', skin: '#e8b88a', hat: 'helmet', hatColor: '#94a3b8', weapon: 'hammer' },
  3: { body: '#15803d', trim: '#fde047', legs: '#3f2b1a', skin: '#f1c58f', hat: 'hood',   hatColor: '#14532d', weapon: 'sack' },
  4: { body: '#7e22ce', trim: '#fbbf24', legs: '#1f1633', skin: '#d9a273', hat: 'horns',  hatColor: '#cbd5e1', weapon: 'axe' },
  5: { body: '#111827', trim: '#facc15', legs: '#0b0f1a', skin: '#f0c9a0', hat: 'crown',  hatColor: '#facc15', weapon: 'sword', cape: true }
};

function bossWeapon(c, kind, hx, hy, ang) {
  c.save(); c.translate(hx, hy); c.rotate(ang); c.lineCap = 'round';
  c.strokeStyle = '#78350f'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-8, 0); c.lineTo(kind === 'sword' ? 6 : 46, 0); c.stroke();
  if (kind === 'fork') {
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
  c.beginPath(); c.roundRect(-25, -66 + sq, 50, 44, 11); c.fill(); c.stroke();
  c.fillStyle = look.trim; c.fillRect(-25, -36 + sq, 50, 6);
  c.fillRect(-4, -38 + sq, 8, 10);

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
  c.strokeStyle = '#111827'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(-11, hy - 6); c.lineTo(-2, hy - 2); c.moveTo(11, hy - 6); c.lineTo(2, hy - 2); c.stroke();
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

export function generateAllTextures(scene) {
  makePlayerFrames(scene);
  makeEnemyFrames(scene);
  makeWorld(scene);
  makeObjects(scene);
  makeBossTextures(scene);
}
