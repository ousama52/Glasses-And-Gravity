// On-screen touch controls, rendered as a fixed HTML layer above the Phaser
// canvas. Uses pointer events (not click) so holding a direction works, and
// each button tracks its own pointer so multi-touch (move + jump) works.
// On non-touch devices the overlay stays hidden and this module is inert.

export const touchState = {
  left: false,
  right: false,
  jump: false,
  focus: false,
};

const isTouchDevice = () =>
  'ontouchstart' in window || navigator.maxTouchPoints > 0;

let focusBtn = null;
let enabled = false;

function bindButton(id, prop) {
  const el = document.getElementById(id);
  if (!el) return null;
  const press = (e) => {
    e.preventDefault();
    touchState[prop] = true;
    el.classList.add('pressed');
    if (el.setPointerCapture && e.pointerId !== undefined) {
      try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
  };
  const release = (e) => {
    e.preventDefault();
    touchState[prop] = false;
    el.classList.remove('pressed');
  };
  el.addEventListener('pointerdown', press);
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('lostpointercapture', release);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  return el;
}

function updateRotateOverlay() {
  const overlay = document.getElementById('rotate-overlay');
  if (!overlay) return;
  const portrait = window.innerHeight > window.innerWidth;
  overlay.style.display = enabled && portrait ? 'flex' : 'none';
}

export function initTouchControls() {
  enabled = isTouchDevice();
  if (enabled) {
    const container = document.getElementById('touch-controls');
    container.style.display = 'block';
    bindButton('tc-left', 'left');
    bindButton('tc-right', 'right');
    bindButton('tc-jump', 'jump');
    focusBtn = bindButton('tc-focus', 'focus');
    setFocusButtonVisible(false); // hidden until the story unlocks the ability
  }
  window.addEventListener('resize', updateRotateOverlay);
  window.addEventListener('orientationchange', updateRotateOverlay);
  updateRotateOverlay();
}

export function setFocusButtonVisible(visible) {
  if (focusBtn) focusBtn.style.display = visible ? 'flex' : 'none';
}
