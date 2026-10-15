import Phaser from 'phaser';

// type: 'lens' (counts toward the level tally) or 'life' (spare glasses, +1 life)
// hidden lenses start invisible and are revealed by the focus ability;
// once seen they stay visible.
export default class Collectible extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type, hidden = false) {
    super(scene, x, y, type === 'life' ? 'glasses' : 'lens', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setAllowGravity(false);
    this.setDepth(8);
    this.type = type;
    this.hidden = hidden;
    this.revealed = !hidden;
    this.collected = false;

    if (type === 'lens') this.play('lens-spin');
    if (hidden) {
      this.setAlpha(0);
      this.body.enable = false;
    } else {
      // gentle hover
      scene.tweens.add({
        targets: this,
        y: y - 4,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  reveal() {
    if (this.revealed || this.collected) return;
    this.revealed = true;
    this.body.enable = true;
    this.scene.tweens.add({ targets: this, alpha: 1, duration: 250 });
  }

  collect() {
    if (this.collected) return;
    this.collected = true;
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      y: this.y - 24,
      alpha: 0,
      scale: 1.6,
      duration: 280,
      onComplete: () => this.destroy(),
    });
  }
}
