import LevelScene from './LevelScene.js';
import level4 from '../data/levels/level4.js';

export default class Level4Scene extends LevelScene {
  constructor() {
    super('Level4', level4, 'afterL4');
  }
}
