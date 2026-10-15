import Phaser from 'phaser';
import Min from '../entities/Min.js';
import DialogueBox from '../ui/DialogueBox.js';
import { DIALOGUE } from '../data/dialogue.js';
import { GameState } from '../state.js';
import { sfx } from '../sfx.js';
import { setFocusButtonVisible } from '../ui/TouchControls.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

// The ending cutscene: the cage opens, Min is freed, short dialogue,
// then "The End" with credits.
export default class RescueScene extends Phaser.Scene {
  constructor() {
    super('Rescue');
  }

  create() {
    setFocusButtonVisible(false);
    this.cameras.main.setBackgroundColor('#2a2d3d');

    // tower interior
    const floorY = GAME_HEIGHT - 64;
    this.add.tileSprite(0, floorY, GAME_WIDTH, 32, 'tiles', 14).setOrigin(0, 0);
    this.add.tileSprite(0, floorY + 32, GAME_WIDTH, 32, 'tiles', 14).setOrigin(0, 0);
    this.add.image(200, 160, 'tiles', 15).setScale(2);
    this.add.image(760, 140, 'tiles', 15).setScale(2);
    // a soft shaft of light on the cage
    this.add.triangle(640, 0, 0, 0, 320, 0, 160, floorY, 0xfff3b0, 0.06).setOrigin(0, 0);

    const cageX = GAME_WIDTH / 2 + 140;
    this.min = new Min(this, cageX, floorY - 28);
    this.cage = this.add.image(cageX, floorY, 'cage').setOrigin(0.5, 1).setDepth(12);

    this.htoo = this.add.sprite(-40, floorY, 'htoo').setOrigin(0.5, 1).setDepth(15);
    this.htoo.play('htoo-run');

    // 1. Htoo runs in
    this.tweens.add({
      targets: this.htoo,
      x: cageX - 130,
      duration: 1600,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.htoo.play('htoo-focus');
        this.time.delayedCall(500, () => this.openCage());
      },
    });

    this.cameras.main.fadeIn(600, 16, 16, 24);
  }

  openCage() {
    sfx.focus(true);
    // glasses glint
    const glint = this.add.star(this.htoo.x + 8, this.htoo.y - 82, 4, 3, 10, 0xffffff)
      .setDepth(16);
    this.tweens.add({
      targets: glint, angle: 90, alpha: 0, scale: 2, duration: 500,
      onComplete: () => glint.destroy(),
    });

    // cage shakes, then swings open (fades and lifts away)
    this.tweens.add({
      targets: this.cage,
      x: this.cage.x + 3,
      duration: 60,
      yoyo: true,
      repeat: 6,
      onComplete: () => {
        sfx.complete();
        this.tweens.add({
          targets: this.cage,
          y: this.cage.y - 90,
          angle: -8,
          alpha: 0,
          duration: 900,
          ease: 'Quad.easeIn',
        });
        this.min.celebrate();
        this.htoo.play('htoo-idle');
        this.spawnHearts();
        this.time.delayedCall(1100, () => this.startDialogue());
      },
    });
  }

  spawnHearts() {
    this.time.addEvent({
      delay: 350,
      repeat: 8,
      callback: () => {
        const h = this.add.text(
          Phaser.Math.Between(this.htoo.x, this.min.x),
          this.min.y - 60,
          '♥',
          { fontSize: `${Phaser.Math.Between(14, 24)}px`, color: '#ff8fa3' },
        ).setDepth(16);
        this.tweens.add({
          targets: h,
          y: h.y - Phaser.Math.Between(60, 110),
          x: h.x + Phaser.Math.Between(-20, 20),
          alpha: 0,
          duration: 1500,
          onComplete: () => h.destroy(),
        });
      },
    });
  }

  startDialogue() {
    new DialogueBox(this, DIALOGUE.rescue.lines, () => this.showTheEnd());
  }

  showTheEnd() {
    let got = 0;
    let total = 0;
    Object.keys(GameState.lensTotals).forEach((k) => {
      got += GameState.lensCollected[k] ?? 0;
      total += GameState.lensTotals[k] ?? 0;
    });

    const overlay = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x101018, 0.75)
      .setDepth(50).setAlpha(0);
    const end = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 70, 'The End ♥', {
      fontFamily: 'Verdana, sans-serif', fontSize: '54px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#22335c', strokeThickness: 8,
    }).setOrigin(0.5).setDepth(51).setAlpha(0);
    const stats = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2,
      `Focus Lenses found: ${got} / ${total}`, {
        fontFamily: 'Verdana, sans-serif', fontSize: '20px', color: '#bfe8ff',
      }).setOrigin(0.5).setDepth(51).setAlpha(0);
    const credits = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 60,
      'Made with Phaser 3 · All pixel art drawn in code for this game\nSound effects synthesized with WebAudio · No external assets were harmed', {
        fontFamily: 'Verdana, sans-serif', fontSize: '14px', color: '#8a93a8',
        align: 'center', lineSpacing: 6,
      }).setOrigin(0.5).setDepth(51).setAlpha(0);
    const hint = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 50, 'tap to return to the title', {
      fontFamily: 'Verdana, sans-serif', fontSize: '15px', color: '#8a93a8',
    }).setOrigin(0.5).setDepth(51).setAlpha(0);

    this.tweens.add({ targets: [overlay, end, stats, credits, hint], alpha: 1, duration: 900 });

    this.time.delayedCall(1200, () => {
      const back = () => {
        if (this.leaving) return;
        this.leaving = true;
        this.cameras.main.fadeOut(600, 16, 16, 24);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Title'));
      };
      this.input.once('pointerdown', back);
      this.input.keyboard.once('keydown-SPACE', back);
      this.input.keyboard.once('keydown-ENTER', back);
    });
  }
}
