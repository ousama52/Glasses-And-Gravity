import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // loading bar
    const barW = 320;
    const barH = 18;
    const x = (GAME_WIDTH - barW) / 2;
    const y = GAME_HEIGHT / 2;
    const outline = this.add.graphics();
    outline.lineStyle(2, 0x7fe3ff, 1).strokeRect(x - 3, y - 3, barW + 6, barH + 6);
    const fill = this.add.graphics();
    this.add.text(GAME_WIDTH / 2, y - 30, 'Loading…', {
      fontFamily: 'Verdana, sans-serif', fontSize: '18px', color: '#bfe8ff',
    }).setOrigin(0.5);
    this.load.on('progress', (value) => {
      fill.clear().fillStyle(0x7fe3ff, 1).fillRect(x, y, barW * value, barH);
    });

    this.load.setPath('assets');
    this.load.spritesheet('htoo', 'sprites/htoo/htoo.png', { frameWidth: 32, frameHeight: 48 });
    this.load.spritesheet('min', 'sprites/min/min.png', { frameWidth: 32, frameHeight: 48 });
    this.load.spritesheet('slime', 'enemies/slime.png', { frameWidth: 32, frameHeight: 24 });
    this.load.spritesheet('bat', 'enemies/bat.png', { frameWidth: 32, frameHeight: 24 });
    this.load.spritesheet('lens', 'items/lens.png', { frameWidth: 24, frameHeight: 24 });
    this.load.spritesheet('tiles', 'tiles/tileset.png', { frameWidth: 32, frameHeight: 32 });
    this.load.image('glasses', 'items/glasses.png');
    this.load.image('flag', 'tiles/flag.png');
    this.load.image('cage', 'sprites/min/cage.png');
    this.load.image('hills-far', 'tiles/hills-far.png');
    this.load.image('hills-near', 'tiles/hills-near.png');
    this.load.image('clouds', 'tiles/clouds.png');
    this.load.image('portrait-htoo', 'ui/portrait-htoo.png');
    this.load.image('portrait-min', 'ui/portrait-min.png');
    this.load.image('portrait-min-happy', 'ui/portrait-min-happy.png');
  }

  create() {
    const anims = this.anims;
    anims.create({ key: 'htoo-idle', frames: anims.generateFrameNumbers('htoo', { start: 0, end: 1 }), frameRate: 3, repeat: -1 });
    anims.create({ key: 'htoo-run', frames: anims.generateFrameNumbers('htoo', { start: 2, end: 5 }), frameRate: 11, repeat: -1 });
    anims.create({ key: 'htoo-jump', frames: [{ key: 'htoo', frame: 6 }], frameRate: 1 });
    anims.create({ key: 'htoo-fall', frames: [{ key: 'htoo', frame: 7 }], frameRate: 1 });
    anims.create({ key: 'htoo-focus', frames: anims.generateFrameNumbers('htoo', { start: 8, end: 9 }), frameRate: 4, repeat: -1 });
    anims.create({ key: 'min-sad', frames: anims.generateFrameNumbers('min', { start: 0, end: 1 }), frameRate: 2, repeat: -1 });
    anims.create({ key: 'min-cheer', frames: anims.generateFrameNumbers('min', { start: 2, end: 3 }), frameRate: 5, repeat: -1 });
    anims.create({ key: 'slime-walk', frames: anims.generateFrameNumbers('slime', { start: 0, end: 1 }), frameRate: 4, repeat: -1 });
    anims.create({ key: 'bat-fly', frames: anims.generateFrameNumbers('bat', { start: 0, end: 1 }), frameRate: 8, repeat: -1 });
    anims.create({ key: 'lens-spin', frames: anims.generateFrameNumbers('lens', { start: 0, end: 3 }), frameRate: 6, repeat: -1 });

    this.scene.start('Title');
  }
}
