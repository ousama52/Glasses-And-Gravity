// Story beats shown by StoryScene between levels.
// `unlockFocus: true` grants the glasses ability when the beat finishes.
export const DIALOGUE = {
  intro: {
    title: 'Chapter 1 · The Quiet Morning',
    next: 'Level1',
    lines: [
      { who: 'narrator', text: 'The morning the Gray Keeper drifted through the valley, every bright thing went missing — ripe mangoes, marigolds... and Min.' },
      { who: 'htoo', text: 'He left his kite still flying. Min would never do that.' },
      { who: 'htoo', text: 'Hold on, Min. I\'m coming to get you.' },
    ],
  },
  afterL1: {
    title: 'Chapter 2 · The Humming Lens',
    next: 'Level2',
    unlockFocus: true,
    lines: [
      { who: 'narrator', text: 'At the edge of the fields, Htoo found one of the Keeper\'s dropped lenses. It hummed like a summer wire.' },
      { who: 'htoo', text: 'When I hold it to my glasses... oh! There are paths hidden everywhere.' },
      { who: 'narrator', text: 'Focus unlocked! Hold SHIFT (or the 👓 button) to reveal what others can\'t see.' },
    ],
  },
  afterL2: {
    title: 'Chapter 3 · A Scrap of Yellow',
    next: 'Level3',
    lines: [
      { who: 'narrator', text: 'Deep in the woods, a startled bat dropped a scrap of yellow cloth.' },
      { who: 'htoo', text: 'Min\'s shirt! So he IS this way. Through the caves, then.' },
      { who: 'htoo', text: 'Scared of the dark, scared of bats... he must be trying so hard to be brave right now.' },
    ],
  },
  afterL3: {
    title: 'Chapter 4 · The Broken Bridge',
    next: 'Level4',
    lines: [
      { who: 'narrator', text: 'Beyond the caves, the old wind-bridge hung in pieces over the gorge.' },
      { who: 'htoo', text: 'The Keeper cut the ropes. It really doesn\'t want visitors.' },
      { who: 'htoo', text: 'Fine. If there\'s no bridge... I\'ll go the way the wind goes.' },
    ],
  },
  afterL4: {
    title: 'Chapter 5 · The Gray Tower',
    next: 'Level5',
    lines: [
      { who: 'narrator', text: 'Above the clouds stood the Keeper\'s tower — gray as a rainy Monday, and just as quiet.' },
      { who: 'htoo', text: 'Every bright thing it ever took is locked up there. Including the brightest one.' },
      { who: 'htoo', text: 'Almost there, Min. Don\'t stop being brave.' },
    ],
  },
  rescue: {
    lines: [
      { who: 'min-happy', text: 'Htoo?! You crossed the WHOLE valley?' },
      { who: 'htoo', text: 'Of course. You\'d have done it for me. Well — you\'d have gotten lost, but you\'d have tried.' },
      { who: 'min-happy', text: '...I wasn\'t even that scared, you know.' },
      { who: 'htoo', text: 'Min. The cage was shaking.' },
      { who: 'min-happy', text: 'That was the wind!' },
      { who: 'narrator', text: 'And hand in hand they walked home, while behind them the valley slowly got its brightest things back.' },
    ],
  },
};
