import Phaser from 'phaser';
import { touchState } from '../ui/TouchControls.js';
import { sfx } from '../sfx.js';

const RUN_SPEED = 230;
const JUMP_VELOCITY = -450;
const COYOTE_MS = 110;   // grace after walking off a ledge
const BUFFER_MS = 130;   // jump pressed slightly before landing still counts

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'htoo', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setSize(18, 44).setOffset(7, 4);
    this.body.setMaxVelocityY(900); // avoid tunnelling through tiles
    this.setCollideWorldBounds(true);
    this.setDepth(20);

    const kb = scene.input.keyboard;
    this.cursors = kb.createCursorKeys();
    this.keys = kb.addKeys('W,A,S,D,SPACE,SHIFT,F');

    this.lastGroundedAt = -9999;
    this.jumpBufferedAt = -9999;
    this.prevJumpHeld = false;
    this.jumpCut = false;
    this.focusWant = false;
    this.frozen = false; // during cutscenes / level-complete
  }

  freeze() {
    this.frozen = true;
    this.setVelocityX(0);
    this.anims.play('htoo-idle', true);
  }

  update(time) {
    if (this.frozen) return;
    const { cursors, keys } = this;

    const left = cursors.left.isDown || keys.A.isDown || touchState.left;
    const right = cursors.right.isDown || keys.D.isDown || touchState.right;
    const jumpHeld =
      cursors.up.isDown || keys.W.isDown || keys.SPACE.isDown || touchState.jump;
    this.focusWant = keys.SHIFT.isDown || keys.F.isDown || touchState.focus;

    // horizontal
    const dir = (right ? 1 : 0) - (left ? 1 : 0);
    this.setVelocityX(dir * RUN_SPEED);
    if (dir !== 0) this.setFlipX(dir < 0);

    // grounded bookkeeping (coyote time)
    const onGround = this.body.blocked.down;
    if (onGround) {
      this.lastGroundedAt = time;
      this.jumpCut = false;
    }

    // jump buffering: record the press edge, spend it when allowed
    if (jumpHeld && !this.prevJumpHeld) this.jumpBufferedAt = time;
    this.prevJumpHeld = jumpHeld;

    const canJump = time - this.lastGroundedAt < COYOTE_MS;
    const wantsJump = time - this.jumpBufferedAt < BUFFER_MS;
    if (canJump && wantsJump && this.body.velocity.y >= -20) {
      this.setVelocityY(JUMP_VELOCITY);
      this.jumpBufferedAt = -9999;
      this.lastGroundedAt = -9999;
      sfx.jump();
    }

    // variable jump height: releasing early cuts the rise
    if (!jumpHeld && this.body.velocity.y < -60 && !this.jumpCut) {
      this.setVelocityY(this.body.velocity.y * 0.45);
      this.jumpCut = true;
    }

    // animation
    if (!onGround) {
      this.anims.play(this.body.velocity.y < 0 ? 'htoo-jump' : 'htoo-fall', true);
    } else if (dir !== 0) {
      this.anims.play('htoo-run', true);
    } else if (this.focusWant && this.scene.focus?.active) {
      this.anims.play('htoo-focus', true);
    } else {
      this.anims.play('htoo-idle', true);
    }
  }

  bounceOffEnemy() {
    this.setVelocityY(-320);
  }
}
