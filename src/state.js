// Global run state for the whole playthrough. A solo, client-side game —
// a plain module singleton is all we need.
export const GameState = {
  lives: 3,
  maxLives: 5,
  focusUnlocked: false,
  currentLevel: 'Level1',
  lensCollected: {}, // { Level1: 4, ... }
  lensTotals: {},    // filled in when each level parses its map

  reset() {
    this.lives = 3;
    this.focusUnlocked = false;
    this.currentLevel = 'Level1';
    this.lensCollected = {};
    this.lensTotals = {};
  },

  // fresh attempt at the current level after a game over
  retryLevel() {
    this.lives = 3;
    this.lensCollected[this.currentLevel] = 0;
  },
};

export const LEVEL_ORDER = ['Level1', 'Level2', 'Level3', 'Level4', 'Level5'];
