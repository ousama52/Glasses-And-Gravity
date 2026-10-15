import Phaser from 'phaser';

// The rescue target. In Level 5 he sits caged and sad; RescueScene reuses
// this sprite for the freed celebration.
export default class Min extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'min', 0);
    scene.add.existing(this);
    this.setDepth(9);
    this.play('min-sad');
  }

  celebrate() {
    this.play('min-cheer');
    this.scene.tweens.add({
      targets: this,
      y: this.y - 12,
      duration: 260,
      yoyo: true,
      repeat: -1,
      ease: 'Quad.easeOut',
    });
  }
}
