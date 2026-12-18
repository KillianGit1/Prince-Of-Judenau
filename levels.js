// Deterministischer Level-Generator (50 Level) – reine Daten, kein Rendering.
import { getGrainForLevel, BOSS_DEFS, SHOP_LEVELS } from './config.js';
import { makeBoss } from './boss.js';

function createRng(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildLevel(levelNum) {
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

