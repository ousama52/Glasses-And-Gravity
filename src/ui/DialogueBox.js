import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { sfx } from '../sfx.js';

const NAMES = { htoo: 'Htoo', min: 'Min', narrator: '' };
const PORTRAITS = {
  htoo: 'portrait-htoo',
  min: 'portrait-min',
  'min-happy': 'portrait-min-happy',
};

// Simple portrait + typewriter text box. Advance with tap / SPACE / ENTER.
// lines: [{ who: 'htoo'|'min'|'min-happy'|'narrator', text: '...' }]
export default class DialogueBox {
  constructor(scene, lines, onDone) {
    this.scene = scene;
    this.lines = lines;
    this.onDone = onDone;
    this.index = 0;
    this.typing = null;

    const boxY = GAME_HEIGHT - 92;
    this.panel = scene.add
      .rectangle(GAME_WIDTH / 2, boxY, GAME_WIDTH - 80, 150, 0x141824, 0.92)
      .setStrokeStyle(3, 0x7fe3ff, 0.6)
      .setScrollFactor(0)
      .setDepth(2000);
    this.portrait = scene.add
      .image(96, boxY, 'portrait-htoo')
      .setScrollFactor(0)
      .setDepth(2001);
    this.nameText = scene.add
      .text(160, boxY - 56, '', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#7fe3ff',
      })
      .setScrollFactor(0)
      .setDepth(2001);
    this.bodyText = scene.add
      .text(160, boxY - 30, '', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '19px',
        color: '#f2f4f8',
        wordWrap: { width: GAME_WIDTH - 300 },
        lineSpacing: 6,
      })
      .setScrollFactor(0)
      .setDepth(2001);
    this.nextHint = scene.add
      .text(GAME_WIDTH - 70, boxY + 52, '▸', {
        fontFamily: 'Verdana, sans-serif',
        fontSize: '22px',
        color: '#7fe3ff',
      })
      .setScrollFactor(0)
      .setDepth(2001);
    scene.tweens.add({
      targets: this.nextHint,
      alpha: 0.2,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });

    this.advanceHandler = () => this.advance();
    scene.input.on('pointerdown', this.advanceHandler);
    this.spaceKey = scene.input.keyboard.addKey('SPACE');
    this.enterKey = scene.input.keyboard.addKey('ENTER');
    this.spaceKey.on('down', this.advanceHandler);
    this.enterKey.on('down', this.advanceHandler);

    this.showLine();
  }

  showLine() {
    const line = this.lines[this.index];
    const isNarrator = line.who === 'narrator';
    this.portrait.setVisible(!isNarrator);
    if (!isNarrator) this.portrait.setTexture(PORTRAITS[line.who]);
    this.nameText.setText(NAMES[line.who] ?? NAMES[line.who.split('-')[0]] ?? '');
    if (line.who.startsWith('min')) this.nameText.setText('Min');

    // typewriter effect
    this.bodyText.setText('');
    this.nextHint.setVisible(false);
    let i = 0;
    this.typing = this.scene.time.addEvent({
      delay: 22,
      repeat: line.text.length - 1,
      callback: () => {
        i += 1;
        this.bodyText.setText(line.text.slice(0, i));
        if (i % 3 === 0) sfx.tick();
        if (i >= line.text.length) {
          this.typing = null;
          this.nextHint.setVisible(true);
        }
      },
    });
  }

  advance() {
    const line = this.lines[this.index];
    if (this.typing) {
      // finish the current line instantly
      this.typing.remove();
      this.typing = null;
      this.bodyText.setText(line.text);
      this.nextHint.setVisible(true);
      return;
    }
    this.index += 1;
    if (this.index < this.lines.length) {
      this.showLine();
    } else {
      this.destroy();
      this.onDone?.();
    }
  }

  destroy() {
    this.scene.input.off('pointerdown', this.advanceHandler);
    this.spaceKey.off('down', this.advanceHandler);
    this.enterKey.off('down', this.advanceHandler);
    if (this.typing) this.typing.remove();
    [this.panel, this.portrait, this.nameText, this.bodyText, this.nextHint]
      .forEach((o) => o.destroy());
  }
}
