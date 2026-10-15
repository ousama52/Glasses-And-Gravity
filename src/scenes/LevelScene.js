import Phaser from 'phaser';
import Player from '../entities/Player.js';
import { Slime, Bat } from '../entities/Enemy.js';
import Collectible from '../entities/Collectible.js';
import Min from '../entities/Min.js';
import Hud from '../ui/Hud.js';
import { GameState } from '../state.js';
import { sfx } from '../sfx.js';
import { setFocusButtonVisible } from '../ui/TouchControls.js';
import { GAME_WIDTH, GAME_HEIGHT, TILE } from '../constants.js';

const FOCUS_DRAIN = 40; // per second while held
const FOCUS_REGEN = 26;
const FOCUS_MIN_RESTART = 15; // must recover this much after draining dry
const FOCUS_LINGER_MS = 400; // platforms stay solid briefly after release

// Shared platforming logic. Each LevelNScene subclass just supplies its
// map data and the story beat that follows it.
export default class LevelScene extends Phaser.Scene {
  constructor(key, level, nextBeat) {
    super(key);
    this.levelData = level;
    this.nextBeat = nextBeat;
  }

  create() {
    const level = this.levelData;
    GameState.currentLevel = this.scene.key;
    GameState.lensCollected[this.scene.key] = 0;

    this.finished = false;
    this.playerInvuln = false;
    this.enemySlow = 1;
    this.focus = { meter: 100, active: false, drained: false };

    const rows = level.rows;
    this.mapWidth = rows[0].length * TILE;
    this.mapHeight = rows.length * TILE;

    this.cameras.main.setBackgroundColor(level.sky);
    this.createParallax(level.parallax ?? {});

    // groups
    this.solids = this.physics.add.staticGroup();
    this.spikes = this.physics.add.staticGroup();
    this.checkpoints = this.physics.add.staticGroup();
    this.hiddenTiles = [];
    this.collectibles = this.add.group();
    this.slimes = this.add.group();
    this.bats = this.add.group();
    this.solidCells = new Set();

    this.parseMap(rows, level.theme);
    GameState.lensTotals[this.scene.key] = this.lensTotal;

    // player
    this.player = new Player(this, this.spawnPoint.x, this.spawnPoint.y);
    this.checkpointPos = { ...this.spawnPoint };

    // physics wiring
    this.physics.world.setBounds(0, -200, this.mapWidth, this.mapHeight + 400);
    this.physics.add.collider(this.player, this.solids);
    this.hiddenCollider = this.physics.add.collider(this.player, this.hiddenTiles);
    this.physics.add.collider(this.slimes, this.solids);
    this.physics.add.overlap(this.player, this.spikes, () => this.hurtPlayer());
    this.physics.add.overlap(this.player, this.slimes, (p, e) => this.onEnemyContact(e));
    this.physics.add.overlap(this.player, this.bats, (p, e) => this.onEnemyContact(e));
    this.physics.add.overlap(this.player, this.collectibles.getChildren(), (p, c) => this.onCollect(c));
    this.physics.add.overlap(this.player, this.checkpoints, (p, c) => this.onCheckpoint(c));
    if (this.flagZone) {
      this.physics.add.overlap(this.player, this.flagZone, () => this.completeLevel());
    }
    if (this.cageZone) {
      this.physics.add.overlap(this.player, this.cageZone, () => this.reachMin());
    }

    // camera
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.mapWidth, this.mapHeight);
    cam.startFollow(this.player, true, 0.12, 0.12);
    cam.setRoundPixels(true);

    // focus vignette
    this.vignette = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x7fe3ff, 0.08)
      .setScrollFactor(0)
      .setDepth(900)
      .setVisible(false);

    this.hud = new Hud(this);
    this.hud.toast(level.name);
    setFocusButtonVisible(GameState.focusUnlocked);

    cam.fadeIn(400, 16, 16, 24);
  }

  // ---------- map parsing ----------
  parseMap(rows, theme) {
    const SOLID = {
      G: theme.top, '#': theme.fill, S: 2, B: 4, C: 5, T: 14, '-': 8,
    };
    const DECO = { W: 15, D: 3 };
    this.lensTotal = 0;
    this.spawnPoint = { x: 64, y: 64 };

    rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        const cx = c * TILE + TILE / 2;
        const cy = r * TILE + TILE / 2;
        if (ch in SOLID) {
          this.solids.create(cx, cy, 'tiles', SOLID[ch]);
          this.solidCells.add(`${c},${r}`);
        } else if (ch in DECO) {
          this.add.image(cx, cy, 'tiles', DECO[ch]).setDepth(-1);
        } else if (ch === '^') {
          const s = this.spikes.create(cx, cy, 'tiles', 6);
          s.body.setSize(26, 14);
          s.body.setOffset(3, 18);
        } else if (ch === 'H') {
          const t = this.physics.add.staticSprite(cx, cy, 'tiles', 7);
          t.setAlpha(0);
          t.body.enable = false;
          this.hiddenTiles.push(t);
        } else if (ch === 'k') {
          this.checkpoints.create(cx, cy, 'tiles', 9);
        } else if (ch === 'o' || ch === 'h') {
          this.collectibles.add(new Collectible(this, cx, cy, 'lens', ch === 'h'));
          this.lensTotal += 1;
        } else if (ch === 'g') {
          this.collectibles.add(new Collectible(this, cx, cy, 'life'));
        } else if (ch === 'e') {
          this.slimes.add(new Slime(this, cx, (r + 1) * TILE - 12));
        } else if (ch === 'f') {
          this.bats.add(new Bat(this, cx, cy));
        } else if (ch === 'P') {
          this.spawnPoint = { x: cx, y: (r + 1) * TILE - 24 };
        } else if (ch === 'X') {
          this.add.image(cx, (r + 1) * TILE, 'flag').setOrigin(0.5, 1).setDepth(5);
          this.flagZone = this.add.zone(cx, (r + 1) * TILE - 40, 28, 80);
          this.physics.add.existing(this.flagZone, true);
        } else if (ch === 'M') {
          const bottom = (r + 1) * TILE;
          this.min = new Min(this, cx + 8, bottom - 28);
          this.cage = this.add.image(cx + 8, bottom, 'cage').setOrigin(0.5, 1).setDepth(12);
          this.cageZone = this.add.zone(cx + 8, bottom - 48, 96, 112);
          this.physics.add.existing(this.cageZone, true);
        }
      }
    });
  }

  isSolidAt(worldX, worldY) {
    const c = Math.floor(worldX / TILE);
    const r = Math.floor(worldY / TILE);
    return this.solidCells.has(`${c},${r}`);
  }

  // ---------- parallax ----------
  createParallax(cfg) {
    this.parallaxLayers = [];
    if (cfg.clouds !== false && cfg.clouds) {
      const clouds = this.add
        .tileSprite(0, 24, GAME_WIDTH, 96, 'clouds')
        .setOrigin(0, 0).setScrollFactor(0).setDepth(-6).setAlpha(0.9);
      if (cfg.cloudTint) clouds.setTint(cfg.cloudTint);
      this.parallaxLayers.push({ obj: clouds, factor: 0.06, drift: 6 });
    }
    if (cfg.hills) {
      const far = this.add
        .tileSprite(0, GAME_HEIGHT - 140, GAME_WIDTH, 140, 'hills-far')
        .setOrigin(0, 0).setScrollFactor(0).setDepth(-5);
      if (cfg.farTint) far.setTint(cfg.farTint);
      this.parallaxLayers.push({ obj: far, factor: 0.15, drift: 0 });
      if (cfg.nearHills !== false) {
        const near = this.add
          .tileSprite(0, GAME_HEIGHT - 120, GAME_WIDTH, 120, 'hills-near')
          .setOrigin(0, 0).setScrollFactor(0).setDepth(-4);
        if (cfg.nearTint) near.setTint(cfg.nearTint);
        this.parallaxLayers.push({ obj: near, factor: 0.3, drift: 0 });
      }
    }
  }

  // ---------- focus ability ----------
  setFocusActive(on) {
    if (this.focus.active === on) return;
    this.focus.active = on;
    sfx.focus(on);
    this.enemySlow = on ? 0.35 : 1;
    this.vignette.setVisible(on);
    if (on) {
      this.hiddenTiles.forEach((t) => {
        t.body.enable = true;
        this.tweens.add({ targets: t, alpha: 0.95, duration: 180 });
      });
      this.collectibles.getChildren().forEach((c) => {
        if (c.hidden) c.reveal();
      });
    } else {
      // brief linger so releasing mid-jump isn't instantly fatal
      this.time.delayedCall(FOCUS_LINGER_MS, () => {
        if (this.focus.active) return;
        this.hiddenTiles.forEach((t) => {
          t.body.enable = false;
          this.tweens.add({ targets: t, alpha: 0, duration: 250 });
        });
      });
    }
  }

  updateFocus(dtSec) {
    const f = this.focus;
    const want = this.player.focusWant && GameState.focusUnlocked && !this.finished;
    if (f.drained && f.meter >= FOCUS_MIN_RESTART) f.drained = false;

    if (want && !f.drained && f.meter > 0) {
      this.setFocusActive(true);
      f.meter = Math.max(0, f.meter - FOCUS_DRAIN * dtSec);
      if (f.meter === 0) {
        f.drained = true;
        this.setFocusActive(false);
      }
    } else {
      this.setFocusActive(false);
      f.meter = Math.min(100, f.meter + FOCUS_REGEN * dtSec);
    }
    this.hud.setFocusMeter(f.meter / 100);
  }

  // ---------- interactions ----------
  onCollect(c) {
    if (c.collected || !c.body.enable) return;
    c.collect();
    if (c.type === 'life') {
      GameState.lives = Math.min(GameState.maxLives, GameState.lives + 1);
      sfx.life();
    } else {
      GameState.lensCollected[this.scene.key] += 1;
      sfx.collect();
    }
    this.hud.refresh();
  }

  onCheckpoint(cp) {
    if (cp.activated) return;
    cp.activated = true;
    cp.setFrame(10);
    sfx.checkpoint();
    this.checkpointPos = { x: cp.x, y: cp.y - 8 };
    const label = this.add
      .text(cp.x, cp.y - 40, 'Checkpoint!', {
        fontFamily: 'Verdana, sans-serif', fontSize: '14px',
        color: '#fff3b0', stroke: '#22335c', strokeThickness: 3,
      })
      .setOrigin(0.5).setDepth(50);
    this.tweens.add({
      targets: label, y: label.y - 20, alpha: 0, duration: 1200,
      onComplete: () => label.destroy(),
    });
  }

  onEnemyContact(enemy) {
    if (enemy.dead || this.finished) return;
    const p = this.player;
    const stomping = p.body.velocity.y > 100 && p.body.bottom < enemy.body.top + 14;
    if (stomping) {
      enemy.squish();
      p.bounceOffEnemy();
    } else {
      this.hurtPlayer();
    }
  }

  hurtPlayer() {
    if (this.playerInvuln || this.finished) return;
    GameState.lives -= 1;
    this.hud.refresh();
    sfx.hurt();

    if (GameState.lives <= 0) {
      this.finished = true;
      this.player.freeze();
      this.cameras.main.fadeOut(700, 16, 16, 24);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('GameOver'));
      return;
    }

    // respawn at the last checkpoint with brief invulnerability
    this.cameras.main.flash(220, 255, 90, 90);
    this.player.setPosition(this.checkpointPos.x, this.checkpointPos.y);
    this.player.setVelocity(0, 0);
    this.playerInvuln = true;
    this.tweens.add({
      targets: this.player,
      alpha: 0.3,
      duration: 120,
      yoyo: true,
      repeat: 5,
      onComplete: () => {
        this.player.setAlpha(1);
        this.playerInvuln = false;
      },
    });
  }

  // ---------- level end ----------
  completeLevel() {
    if (this.finished) return;
    this.finished = true;
    this.player.freeze();
    this.setFocusActive(false);
    sfx.complete();

    const key = this.scene.key;
    const got = GameState.lensCollected[key];
    const total = GameState.lensTotals[key];

    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x101018, 0.55)
      .setScrollFactor(0).setDepth(1500);
    this.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, 420, 220, 0x141824, 0.95)
      .setStrokeStyle(3, 0x7fe3ff, 0.7).setScrollFactor(0).setDepth(1501);
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, 'Level Clear!', {
      fontFamily: 'Verdana, sans-serif', fontSize: '34px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#22335c', strokeThickness: 6,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1502);
    this.add.sprite(GAME_WIDTH / 2 - 70, GAME_HEIGHT / 2, 'lens', 0)
      .setScrollFactor(0).setDepth(1502).play('lens-spin');
    this.add.text(GAME_WIDTH / 2 - 46, GAME_HEIGHT / 2, `${got} / ${total} collected`, {
      fontFamily: 'Verdana, sans-serif', fontSize: '20px', color: '#bfe8ff',
    }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(1502);
    this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 66, 'tap or press SPACE to continue', {
      fontFamily: 'Verdana, sans-serif', fontSize: '15px', color: '#8a93a8',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1502);

    this.time.delayedCall(600, () => {
      const go = () => {
        if (this.leaving) return;
        this.leaving = true;
        this.cameras.main.fadeOut(400, 16, 16, 24);
        this.cameras.main.once('camerafadeoutcomplete', () =>
          this.scene.start('Story', { beat: this.nextBeat }));
      };
      this.input.once('pointerdown', go);
      this.input.keyboard.once('keydown-SPACE', go);
      this.input.keyboard.once('keydown-ENTER', go);
    });
  }

  reachMin() {
    if (this.finished) return;
    this.finished = true;
    this.player.freeze();
    this.setFocusActive(false);
    sfx.complete();
    this.cameras.main.fadeOut(900, 16, 16, 24);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Rescue'));
  }

  // ---------- frame update ----------
  update(time, delta) {
    const dtSec = delta / 1000;
    this.player.update(time);
    this.updateFocus(dtSec);

    this.slimes.getChildren().forEach((s) => s.update(delta));
    this.bats.getChildren().forEach((b) => b.update(delta));

    this.parallaxLayers.forEach((layer) => {
      layer.obj.tilePositionX =
        this.cameras.main.scrollX * layer.factor + (layer.drift ? (time / 1000) * layer.drift : 0);
    });

    // fell off the world
    if (!this.finished && this.player.y > this.mapHeight + 60) {
      this.hurtPlayer();
    }
  }
}
