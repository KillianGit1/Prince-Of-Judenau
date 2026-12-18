// Konstanten & Getreidearten (Bodenmaterial je Level)
export const STAGE_H = 540;      // logische Spielhöhe (Breite ergibt sich aus Seitenverhältnis)
export const MAX_LEVEL = 50;
export const hex = (s) => parseInt(s.replace('#', ''), 16);

export const GRAINS = [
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

export function getGrainForLevel(lv) {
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
export const BOSS_LEVELS = [10, 20, 30, 40, 50];
export const BOSS_DEFS = {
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
export const CHEF_CHANCE = 0.05;
export const CHEF = {
  warn: 2.4,        // Sekunden Vorwarnung
  speed: 1250,      // Tempo in px/s (sehr schnell)
  damage: 5,        // Schaden an Spieler (Herzen) und Monstern (HP)
  w: 172, h: 52     // Größe der Trefferbox
};

// Husos LKW (Level-10-Boss): weißer Koffer-LKW, fährt als Angriff quer durch die Arena.
export const HUSO_TRUCK = {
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
export const BOSS_COINS = 10;
export const ENEMY_COINS = { mouse: 0, rat: 1, pigeon: 1 };
export const SHOP_LEVELS = [10, 20, 30, 40];
export const SWORD_REACH = 54;                 // Grundreichweite des Schwerts in px
export const SHOP = {
  rifle: { icon: '🔫', name: 'Luftdruckgewehr',    desc: 'Schießt geradeaus (Taste F / 🔫-Knopf / Rechtsklick). Inkl. 10 Schuss.', price: 38, ammo: 10 },
  ammo:  { icon: '🎯', name: 'Munition',           desc: '+10 Schuss für das Luftdruckgewehr (max. 40).', price: 9, pack: 10, max: 40 },
  reach: { icon: '📏', name: 'Schwert: Reichweite', desc: '+25 % Reichweite pro Stufe.', prices: [23, 38, 60], step: 0.25 },
  dmg:   { icon: '⚔️', name: 'Schwert: Schaden',   desc: '+1 Schaden pro Schlag pro Stufe.', prices: [45, 83] },
  shoes: { icon: '👟', name: 'Sprungschuhe',        desc: 'Du springst pro Stufe 12 % höher.', prices: [30, 53], step: 0.12 }
};
export const RIFLE = { speed: 950, cooldown: 0.38, damage: 1, range: 0.85 };   // range = Flugzeit in s
