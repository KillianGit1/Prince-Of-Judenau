import { ASSETS } from '../assets.js';
import { generateAllTextures } from '../textures.js';

export class BootScene extends Phaser.Scene {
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
