import LevelScene from './LevelScene.js';
import level2 from '../data/levels/level2.js';

export default class Level2Scene extends LevelScene {
  constructor() {
    super('Level2', level2, 'afterL2');
  }
}
