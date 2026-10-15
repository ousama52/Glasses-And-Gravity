import Phaser from 'phaser';
import { GameState } from '../state.js';
import { GAME_WIDTH } from '../constants.js';

// Heads-up display, fixed to the camera: glasses icons for lives,
// lens counter, and the focus meter once the ability is unlocked.
export default class Hud {
  constructor(scene) {
    this.scene = scene;
    this.lifeIcons = [];

    for (let i = 0; i < GameState.maxLives; i++) {
      const icon = scene.add
        .image(24 + i * 38, 22, 'glasses')
        .setScrollFactor(0)
        .setDepth(1000);
      this.lifeIcons.push(icon);
    }

    this.lensIcon = scene.add
      .sprite(GAME_WIDTH - 92, 24, 'lens', 0)
      .setScrollFactor(0)
      .setDepth(1000);
    this.lensText = scene.add
      .text(GAME_WIDTH - 76, 24, '', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
        stroke: '#22335c',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(1000);

    // focus meter
    this.focusBg = scene.add
      .rectangle(24, 44, 124, 12, 0x22335c, 0.7)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(1000);
    this.focusFill = scene.add
      .rectangle(26, 44, 120, 8, 0x7fe3ff, 1)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(1001);
    this.setFocusVisible(GameState.focusUnlocked);

    this.refresh();
  }

  refresh() {
    this.lifeIcons.forEach((icon, i) => {
      icon.setVisible(i < GameState.lives);
    });
    const key = this.scene.scene.key;
    const got = GameState.lensCollected[key] ?? 0;
    const total = GameState.lensTotals[key] ?? 0;
    this.lensText.setText(`${got} / ${total}`);
  }

  setFocusVisible(visible) {
    this.focusBg.setVisible(visible);
    this.focusFill.setVisible(visible);
  }

  setFocusMeter(fraction) {
    this.focusFill.width = 120 * Phaser.Math.Clamp(fraction, 0, 1);
  }

  toast(message) {
    const text = this.scene.add
      .text(GAME_WIDTH / 2, 120, message, {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#22335c',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(1002)
      .setAlpha(0);
    this.scene.tweens.add({
      targets: text,
      alpha: 1,
      duration: 400,
      hold: 1400,
      yoyo: true,
      onComplete: () => text.destroy(),
    });
  }
}
