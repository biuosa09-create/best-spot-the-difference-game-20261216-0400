// Lantern Row — boot, asset painting, the frame loop and button actions.
// Scenes are painted once into offscreen panels (original + twin) whenever the scene
// changes; the loop then only frames them, so play stays smooth on any desktop.

import { STAGE, PANEL, PANEL_SCALE } from './config.js';
import { SCENES, renderPanel } from './scenes.js';
import { createWorld, startScene, restartScene, useHint, saveProgress, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { setMuted } from './sound.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const world = createWorld();
setMuted(world.muted);

// Painted assets: the current scene's two panels, map thumbnails and the title backdrop.
const assets = {
  original: null,
  twin: null,
  thumbs: SCENES.map((s) => renderPanel(s, new Set(), PANEL.w, PANEL.h, 0.5)),
  titleArt: renderPanel(SCENES[0], new Set(), PANEL.w, PANEL.h, 2),
};
let paintedScene = -1;
function paintCurrentScene() {
  if (paintedScene === world.sceneIndex) return;
  paintedScene = world.sceneIndex;
  const s = SCENES[world.sceneIndex];
  assets.original = renderPanel(s, new Set(), PANEL.w, PANEL.h, PANEL_SCALE);
  assets.twin = renderPanel(s, new Set(s.diffs.map((d) => d.id)), PANEL.w, PANEL.h, PANEL_SCALE);
}

// Fit the 1280x720 stage into the window, letterboxed, at device resolution.
let view = { scale: 1, offsetX: 0, offsetY: 0 };
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  const scale = Math.min(canvas.width / STAGE.w, canvas.height / STAGE.h);
  view = {
    scale,
    offsetX: (canvas.width - STAGE.w * scale) / 2,
    offsetY: (canvas.height - STAGE.h * scale) / 2,
    dpr,
  };
}
window.addEventListener('resize', resize);
resize();

function toStage(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * view.dpr;
  const py = (clientY - rect.top) * view.dpr;
  return [(px - view.offsetX) / view.scale, (py - view.offsetY) / view.scale];
}

function onAction(id) {
  if (id === 'play') {
    const next = Math.min(world.progress.unlocked - 1, SCENES.length - 1);
    startScene(world, world.progress.stars[next] > 0 && next === SCENES.length - 1 ? 0 : next,
      { freshRun: true });
  } else if (id === 'map') {
    world.screen = 'map';
  } else if (id === 'title') {
    world.screen = 'title';
  } else if (id.startsWith('scene:')) {
    const index = parseInt(id.slice(6), 10);
    if (index < world.progress.unlocked) startScene(world, index, { freshRun: true });
  } else if (id === 'hint') {
    useHint(world, performance.now());
  } else if (id === 'pause') {
    if (world.screen === 'play') world.screen = 'pause';
  } else if (id === 'resume') {
    if (world.screen === 'pause') world.screen = 'play';
  } else if (id === 'restart' || id === 'retry' || id === 'replay') {
    restartScene(world);
  } else if (id === 'next') {
    startScene(world, Math.min(world.sceneIndex + 1, SCENES.length - 1));
  } else if (id === 'again') {
    startScene(world, 0, { freshRun: true });
  } else if (id === 'lens') {
    world.lensOn = !world.lensOn;
    saveProgress(world);
  } else if (id === 'mute') {
    world.muted = !world.muted;
    setMuted(world.muted);
    saveProgress(world);
  }
}

attachInput(canvas, world, { toStage, onAction, now: () => performance.now() });

// Screenshot staging (?shot=start|play|combo|end) freezes a composed mid-hunt moment.
const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) stageShot(world, shotName);

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(100, nowMs - last);
  last = nowMs;
  const now = world.frozen ? world.frozenNow : nowMs;
  if (!world.frozen) update(world, dt, nowMs);
  paintCurrentScene();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#100e28';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.offsetX, view.offsetY);
  render(ctx, world, assets, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for the maker's own playtests; the game needs nothing from it.
window.__lanternRow = { world, startScene, SCENES };
