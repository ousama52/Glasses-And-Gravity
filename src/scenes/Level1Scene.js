import LevelScene from './LevelScene.js';
import level1 from '../data/levels/level1.js';

export default class Level1Scene extends LevelScene {
  constructor() {
    super('Level1', level1, 'afterL1');
  }
}
