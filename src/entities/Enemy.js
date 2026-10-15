import Phaser from 'phaser';
import { sfx } from '../sfx.js';

// Both enemy types respect scene.enemySlow (set by the focus ability).

export class Slime extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'slime', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setSize(26, 18).setOffset(3, 6);
    this.setDepth(10);
    this.dir = -1;
    this.speed = 42;
    this.dead = false;
    this.play('slime-walk');
  }

  update() {
    if (this.dead) return;
    const slow = this.scene.enemySlow ?? 1;

    if (this.body.blocked.left) this.dir = 1;
    else if (this.body.blocked.right) this.dir = -1;
    else if (this.body.blocked.down) {
      // turn around at ledges
      const aheadX = this.x + this.dir * (this.body.halfWidth + 4);
      const belowY = this.y + this.body.halfHeight + 8;
      if (!this.scene.isSolidAt(aheadX, belowY)) this.dir *= -1;
    }
    this.setVelocityX(this.dir * this.speed * slow);
    this.setFlipX(this.dir > 0);
    this.anims.timeScale = slow;
  }

  squish() {
    if (this.dead) return;
    this.dead = true;
    sfx.stomp();
    this.anims.stop();
    this.setFrame(1);
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      scaleY: 0.3,
      alpha: 0,
      y: this.y + 8,
      duration: 300,
      onComplete: () => this.destroy(),
    });
  }
}

export class Bat extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'bat', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setSize(24, 16).setOffset(4, 4);
    this.body.setAllowGravity(false);
    this.setDepth(10);
    this.baseY = y;
    this.minX = x - 90;
    this.maxX = x + 90;
    this.dir = 1;
    this.speed = 65;
    this.phase = 0;
    this.dead = false;
    this.play('bat-fly');
  }

  update(delta) {
    if (this.dead) return;
    const slow = this.scene.enemySlow ?? 1;
    const dt = delta / 1000;

    this.x += this.dir * this.speed * slow * dt;
    if (this.x < this.minX) { this.x = this.minX; this.dir = 1; }
    if (this.x > this.maxX) { this.x = this.maxX; this.dir = -1; }
    this.phase += dt * 4 * slow;
    this.y = this.baseY + Math.sin(this.phase) * 20;
    this.setFlipX(this.dir < 0);
    this.anims.timeScale = slow;
  }

  squish() {
    if (this.dead) return;
    this.dead = true;
    sfx.stomp();
    this.body.enable = false;
    this.scene.tweens.add({
      targets: this,
      y: this.y + 60,
      angle: 180,
      alpha: 0,
      duration: 400,
      onComplete: () => this.destroy(),
    });
  }
}
