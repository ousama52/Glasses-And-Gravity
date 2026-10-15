import Phaser from 'phaser';
import { config } from './config.js';
import { initTouchControls } from './ui/TouchControls.js';
import { sfx } from './sfx.js';

const game = new Phaser.Game(config);
window.__game = game; // handy for debugging / automated smoke tests
initTouchControls();

// mobile browsers only allow audio after a user gesture
const unlockAudio = () => {
  sfx.unlock();
  window.removeEventListener('pointerdown', unlockAudio);
  window.removeEventListener('keydown', unlockAudio);
};
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', unlockAudio);
