import LevelScene from './LevelScene.js';
import level5 from '../data/levels/level5.js';

// The rescue level: no exit flag — reaching Min's cage ends the level
// (handled by LevelScene.reachMin).
export default class Level5Scene extends LevelScene {
  constructor() {
    super('Level5', level5, null);
  }
}
