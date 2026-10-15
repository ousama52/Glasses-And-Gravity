import Phaser from 'phaser';
import DialogueBox from '../ui/DialogueBox.js';
import { DIALOGUE } from '../data/dialogue.js';
import { GameState } from '../state.js';
import { setFocusButtonVisible } from '../ui/TouchControls.js';
import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';

// Narrative beats between levels: chapter title + dialogue box.
export default class StoryScene extends Phaser.Scene {
  constructor() {
    super('Story');
  }

  init(data) {
    this.beatKey = data.beat ?? 'intro';
  }

  create() {
    const beat = DIALOGUE[this.beatKey];
    this.cameras.main.setBackgroundColor('#141824');

    // soft night-sky backdrop with drifting lens sparkles
    for (let i = 0; i < 14; i++) {
      const s = this.add.sprite(
        Phaser.Math.Between(30, GAME_WIDTH - 30),
        Phaser.Math.Between(30, GAME_HEIGHT - 180),
        'lens',
      ).setAlpha(Phaser.Math.FloatBetween(0.06, 0.18)).setScale(Phaser.Math.FloatBetween(0.5, 1.2));
      s.play({ key: 'lens-spin', startFrame: i % 4 });
      this.tweens.add({
        targets: s,
        y: s.y - Phaser.Math.Between(10, 40),
        duration: Phaser.Math.Between(2500, 5000),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    if (beat.title) {
      const title = this.add.text(GAME_WIDTH / 2, 90, beat.title, {
        fontFamily: 'Verdana, sans-serif', fontSize: '28px', fontStyle: 'bold',
        color: '#bfe8ff', stroke: '#22335c', strokeThickness: 5,
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: title, alpha: 1, duration: 700 });
    }

    new DialogueBox(this, beat.lines, () => {
      if (beat.unlockFocus) {
        GameState.focusUnlocked = true;
        setFocusButtonVisible(true);
      }
      this.cameras.main.fadeOut(400, 16, 16, 24);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(beat.next));
    });

    this.cameras.main.fadeIn(400, 16, 16, 24);
  }
}
