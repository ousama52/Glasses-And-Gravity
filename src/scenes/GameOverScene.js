import Phaser from 'phaser';
import { GameState } from '../state.js';
import { sfx } from '../sfx.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create() {
    this.cameras.main.setBackgroundColor('#141824');

    const glasses = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 110, 'glasses')
      .setScale(3).setAngle(-14).setTint(0x8a93a8);
    this.tweens.add({
      targets: glasses, angle: -8, duration: 1800, yoyo: true, repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 30, 'Out of spare glasses…', {
      fontFamily: 'Verdana, sans-serif', fontSize: '36px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#22335c', strokeThickness: 6,
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 12, 'Min is still waiting for you.', {
      fontFamily: 'Verdana, sans-serif', fontSize: '18px', color: '#8a93a8',
    }).setOrigin(0.5);

    this.makeButton(GAME_WIDTH / 2 - 130, GAME_HEIGHT / 2 + 90, 'Try Again', () => {
      GameState.retryLevel();
      this.go(GameState.currentLevel);
    });
    this.makeButton(GAME_WIDTH / 2 + 130, GAME_HEIGHT / 2 + 90, 'Title Screen', () => {
      this.go('Title');
    });

    this.input.keyboard.on('keydown-SPACE', () => {
      GameState.retryLevel();
      this.go(GameState.currentLevel);
    });

    this.cameras.main.fadeIn(500, 16, 16, 24);
  }

  makeButton(x, y, label, onClick) {
    const btn = this.add.rectangle(x, y, 220, 56, 0x22335c, 0.92)
      .setStrokeStyle(3, 0x7fe3ff, 0.8)
      .setInteractive({ useHandCursor: true });
    this.add.text(x, y, label, {
      fontFamily: 'Verdana, sans-serif', fontSize: '20px', fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);
    btn.on('pointerover', () => btn.setFillStyle(0x2e4578, 0.95));
    btn.on('pointerout', () => btn.setFillStyle(0x22335c, 0.92));
    btn.on('pointerdown', () => {
      sfx.tick();
      onClick();
    });
  }

  go(sceneKey) {
    if (this.leaving) return;
    this.leaving = true;
    this.cameras.main.fadeOut(400, 16, 16, 24);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(sceneKey));
  }
}
