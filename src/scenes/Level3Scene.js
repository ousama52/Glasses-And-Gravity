import LevelScene from './LevelScene.js';
import level3 from '../data/levels/level3.js';

export default class Level3Scene extends LevelScene {
  constructor() {
    super('Level3', level3, 'afterL3');
  }
}
