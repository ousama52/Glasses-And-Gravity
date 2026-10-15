import Phaser from 'phaser';
import { GameState } from '../state.js';
import { sfx } from '../sfx.js';
import { setFocusButtonVisible } from '../ui/TouchControls.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    GameState.reset();
    setFocusButtonVisible(false);
    this.cameras.main.setBackgroundColor('#8ed0f0');

    this.clouds = this.add.tileSprite(0, 30, GAME_WIDTH, 96, 'clouds').setOrigin(0, 0);
    this.add.tileSprite(0, GAME_HEIGHT - 190, GAME_WIDTH, 140, 'hills-far').setOrigin(0, 0);
    this.add.tileSprite(0, GAME_HEIGHT - 160, GAME_WIDTH, 120, 'hills-near').setOrigin(0, 0);
    this.add.tileSprite(0, GAME_HEIGHT - 64, GAME_WIDTH, 32, 'tiles', 0).setOrigin(0, 0);
    this.add.tileSprite(0, GAME_HEIGHT - 32, GAME_WIDTH, 32, 'tiles', 1).setOrigin(0, 0);

    // the two of them on the title screen
    const htoo = this.add.sprite(GAME_WIDTH / 2 - 150, GAME_HEIGHT - 64, 'htoo')
      .setOrigin(0.5, 1).setScale(2.5);
    htoo.play('htoo-idle');
    const lens = this.add.sprite(GAME_WIDTH / 2 - 150, GAME_HEIGHT - 210, 'lens')
      .setScale(1.4).setAlpha(0.9);
    lens.play('lens-spin');
    this.tweens.add({
      targets: lens, y: lens.y - 14, duration: 1200, yoyo: true, repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add.text(GAME_WIDTH / 2, 120, 'Glasses & Gravity', {
      fontFamily: 'Verdana, sans-serif', fontSize: '58px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#22335c', strokeThickness: 10,
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 172, 'a little rescue story', {
      fontFamily: 'Verdana, sans-serif', fontSize: '20px', fontStyle: 'italic',
      color: '#22335c',
    }).setOrigin(0.5);

    // start button
    const btn = this.add.rectangle(GAME_WIDTH / 2 + 90, GAME_HEIGHT - 150, 250, 62, 0x22335c, 0.92)
      .setStrokeStyle(3, 0x7fe3ff, 0.9)
      .setInteractive({ useHandCursor: true });
    const btnText = this.add.text(btn.x, btn.y, '▶  Start Story', {
      fontFamily: 'Verdana, sans-serif', fontSize: '24px', fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);
    btn.on('pointerover', () => btn.setFillStyle(0x2e4578, 0.95));
    btn.on('pointerout', () => btn.setFillStyle(0x22335c, 0.92));
    this.tweens.add({
      targets: [btn, btnText], scaleX: 1.03, scaleY: 1.03,
      duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    const start = () => {
      if (this.starting) return;
      this.starting = true;
      sfx.tick();
      this.cameras.main.fadeOut(400, 16, 16, 24);
      this.cameras.main.once('camerafadeoutcomplete', () =>
        this.scene.start('Story', { beat: 'intro' }));
    };
    btn.on('pointerdown', start);
    this.input.keyboard.on('keydown-SPACE', start);
    this.input.keyboard.on('keydown-ENTER', start);

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 14,
      'made with Phaser 3 · original code-drawn pixel art · see CREDITS.md', {
        fontFamily: 'Verdana, sans-serif', fontSize: '12px', color: '#f0e6d2',
      }).setOrigin(0.5).setAlpha(0.9);

    this.cameras.main.fadeIn(400, 16, 16, 24);
  }

  update(time) {
    this.clouds.tilePositionX = (time / 1000) * 6;
  }
}
