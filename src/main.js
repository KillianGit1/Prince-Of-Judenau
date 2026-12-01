import { BootScene } from './scenes/BootScene.js';
import { GameScene } from './scenes/GameScene.js';
import { UIScene } from './scenes/UIScene.js';
import { initInstall } from './install.js';
import { openLeaderboard } from './leaderboard.js';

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
