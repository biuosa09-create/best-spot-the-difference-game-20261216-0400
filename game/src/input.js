// Mouse and keyboard for Lantern Row. Clicks land either on a drawn button (the renderer
// registers its buttons each frame) or inside one of the twin panels. The keyboard drives
// a crosshair so the whole game can be played without a mouse: arrows move it, Tab swaps
// panels, Enter clicks. H hints, P pauses, R restarts, Z toggles the lens, M the sound.

import { PANEL_RECTS } from './render.js';
import { clickPanel, useHint, restartScene } from './world.js';
import { unlockAudio, playClick } from './sound.js';
import { clamp } from './random.js';

export function attachInput(canvas, world, { toStage, onAction, now }) {
  canvas.addEventListener('mousemove', (event) => {
    const [x, y] = toStage(event.clientX, event.clientY);
    world.mouse.x = x;
    world.mouse.y = y;
    world.mouse.inside = true;
    world.crosshair.visible = false;
  });
  canvas.addEventListener('mouseleave', () => {
    world.mouse.inside = false;
  });
  canvas.addEventListener('mousedown', (event) => {
    unlockAudio();
    if (event.button !== 0) return;
    const [x, y] = toStage(event.clientX, event.clientY);
    world.mouse.x = x;
    world.mouse.y = y;
    world.mouse.inside = true;
    handlePress(world, x, y, onAction, now());
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    unlockAudio();
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) {
      event.preventDefault();
    }
    handleKey(world, key, onAction, now());
  });
}

function handlePress(world, x, y, onAction, now) {
  for (const button of world._buttons || []) {
    if (button.disabled) continue;
    if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
      playClick();
      onAction(button.id);
      return;
    }
  }
  if (world.screen !== 'play') return;
  for (let p = 0; p < 2; p++) {
    const r = PANEL_RECTS[p];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      clickPanel(world, p, (x - r.x) / r.w, (y - r.y) / r.h, now);
      return;
    }
  }
}

function handleKey(world, key, onAction, now) {
  const screen = world.screen;
  if (key === 'm') return onAction('mute');
  if (key === 'z') return onAction('lens');
  if (screen === 'title') {
    if (key === 'enter' || key === ' ') onAction('play');
    return;
  }
  if (screen === 'map') {
    if (key === 'escape') onAction('title');
    const n = parseInt(key, 10);
    if (n >= 1 && n <= 8) onAction(`scene:${n - 1}`);
    return;
  }
  if (screen === 'complete') {
    if (key === 'enter' || key === ' ') onAction('next');
    if (key === 'r') onAction('replay');
    return;
  }
  if (screen === 'timeup') {
    if (key === 'enter' || key === ' ' || key === 'r') onAction('retry');
    return;
  }
  if (screen === 'win') {
    if (key === 'enter' || key === ' ') onAction('again');
    return;
  }
  if (key === 'p' || key === 'escape') return onAction(screen === 'pause' ? 'resume' : 'pause');
  if (screen !== 'play') return;
  if (key === 'h') return useHint(world, now);
  if (key === 'r') return restartScene(world);
  const step = 0.045;
  const cross = world.crosshair;
  if (key === 'tab') {
    cross.panel = 1 - cross.panel;
    cross.visible = true;
  } else if (key === 'arrowleft' || key === 'a') {
    cross.x = clamp(cross.x - step, 0.01, 0.99);
    cross.visible = true;
  } else if (key === 'arrowright' || key === 'd') {
    cross.x = clamp(cross.x + step, 0.01, 0.99);
    cross.visible = true;
  } else if (key === 'arrowup' || key === 'w') {
    cross.y = clamp(cross.y - step, 0.01, 0.99);
    cross.visible = true;
  } else if (key === 'arrowdown' || key === 's') {
    cross.y = clamp(cross.y + step, 0.01, 0.99);
    cross.visible = true;
  } else if (key === 'enter' || key === ' ') {
    cross.visible = true;
    clickPanel(world, cross.panel, cross.x, cross.y, now);
  }
}
