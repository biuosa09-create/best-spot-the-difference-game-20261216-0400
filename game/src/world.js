// The rules of Lantern Row: screens, scoring, streaks, hints, the countdown and progress.
// Rendering reads this state; input mutates it through the actions below. A run walks the
// eight scenes in order, but any unlocked scene can be replayed from the market map.

import { DIFFS_PER_SCENE, HINTS_PER_SCENE, SCORE, STORAGE_KEY } from './config.js';
import { SCENES } from './scenes.js';
import * as sound from './sound.js';

export function createWorld() {
  const progress = loadProgress();
  return {
    screen: 'title', // title | map | play | pause | complete | timeup | win
    sceneIndex: 0,
    found: new Set(),
    foundAt: new Map(),
    score: 0,
    sceneStartScore: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    timeLeftMs: SCENES[0].seconds * 1000,
    timeLimitMs: SCENES[0].seconds * 1000,
    streak: 0,
    lastFindAt: -Infinity,
    effects: [],
    hintPulse: null, // { diff, until }
    lastGain: 0,
    lastStars: 0,
    lastTimeBonus: 0,
    lensOn: progress.lensOn,
    muted: progress.muted,
    mouse: { x: -100, y: -100, inside: false },
    crosshair: { panel: 0, x: 0.5, y: 0.5, visible: false },
    progress,
    frozen: false, // screenshot staging freezes the clock and animations
    frozenNow: 0,
  };
}

export function loadProgress() {
  const fallback = {
    unlocked: 1,
    stars: SCENES.map(() => 0),
    best: 0,
    lensOn: true,
    muted: false,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const saved = JSON.parse(raw);
    return {
      unlocked: Math.min(SCENES.length, Math.max(1, saved.unlocked | 0 || 1)),
      stars: SCENES.map((_, i) => Math.min(3, Math.max(0, (saved.stars || [])[i] | 0))),
      best: Math.max(0, saved.best | 0),
      lensOn: saved.lensOn !== false,
      muted: saved.muted === true,
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(world) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      unlocked: world.progress.unlocked,
      stars: world.progress.stars,
      best: world.progress.best,
      lensOn: world.lensOn,
      muted: world.muted,
    }));
  } catch {
    // private browsing: progress simply does not persist
  }
}

export function scene(world) {
  return SCENES[world.sceneIndex];
}

export function remaining(world) {
  return DIFFS_PER_SCENE - world.found.size;
}

// Begin (or restart) a scene. Restarting rolls the score back to what it was
// when the scene began, so a scene can never be farmed for points.
export function startScene(world, index, { freshRun = false } = {}) {
  if (freshRun) world.score = 0;
  world.sceneIndex = index;
  world.found = new Set();
  world.foundAt = new Map();
  world.mistakes = 0;
  world.hintsLeft = HINTS_PER_SCENE;
  world.timeLimitMs = SCENES[index].seconds * 1000;
  world.timeLeftMs = world.timeLimitMs;
  world.streak = 0;
  world.lastFindAt = -Infinity;
  world.effects = [];
  world.hintPulse = null;
  world.sceneStartScore = world.score;
  world.screen = 'play';
}

export function restartScene(world) {
  world.score = world.sceneStartScore;
  startScene(world, world.sceneIndex);
}

// A click inside a panel, in panel-normalised coordinates. Returns what happened.
export function clickPanel(world, panel, nx, ny, now) {
  if (world.screen !== 'play') return 'none';
  const diffs = scene(world).diffs;
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of diffs) {
    const dx = nx - diff.x;
    const dy = (ny - diff.y) * 0.905; // panel aspect: y units are taller than x units
    const dist = Math.hypot(dx, dy);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = diff;
    }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (world.found.has(nearest.id)) return 'already';
    return registerFind(world, nearest, panel, now);
  }
  return registerWrong(world, panel, nx, ny, now);
}

function registerFind(world, diff, panel, now) {
  world.found.add(diff.id);
  world.foundAt.set(diff.id, now);
  world.streak = now - world.lastFindAt <= SCORE.streakWindowMs ? world.streak + 1 : 0;
  world.lastFindAt = now;
  const gain = SCORE.find + Math.min(world.streak, SCORE.streakCap) * SCORE.streakStep;
  world.score += gain;
  world.lastGain = gain;
  if (world.hintPulse && world.hintPulse.diff.id === diff.id) world.hintPulse = null;
  world.effects.push({ kind: 'burst', x: diff.x, y: diff.y, panel, born: now });
  world.effects.push({
    kind: 'popup', x: diff.x, y: diff.y - 0.05, panel, born: now,
    text: `+${gain}`, color: world.streak >= 2 ? '#ffd98a' : '#fff3c4',
  });
  sound.playFind(world.streak);
  if (world.found.size >= DIFFS_PER_SCENE) completeScene(world, now);
  return 'found';
}

function registerWrong(world, panel, nx, ny, now) {
  world.mistakes += 1;
  world.streak = 0;
  world.score = Math.max(world.sceneStartScore, world.score + SCORE.wrong);
  world.timeLeftMs = Math.max(0, world.timeLeftMs - SCORE.wrongSeconds * 1000);
  world.effects.push({ kind: 'wrong', x: nx, y: ny, panel, born: now });
  world.effects.push({
    kind: 'popup', x: nx, y: ny - 0.05, panel, born: now,
    text: `${SCORE.wrong} · -${SCORE.wrongSeconds}s`, color: '#ff9d8a',
  });
  sound.playWrong();
  if (world.timeLeftMs <= 0) timeUp(world);
  return 'wrong';
}

export function useHint(world, now) {
  if (world.screen !== 'play' || world.hintsLeft <= 0) return false;
  const unfound = scene(world).diffs.filter((d) => !world.found.has(d.id));
  if (unfound.length === 0) return false;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  world.hintsLeft -= 1;
  world.score = Math.max(world.sceneStartScore, world.score + SCORE.hint);
  world.hintPulse = { diff, until: now + 2600 };
  sound.playHint();
  return true;
}

function completeScene(world, now) {
  const secondsLeft = Math.ceil(world.timeLeftMs / 1000);
  world.lastTimeBonus = secondsLeft * SCORE.perSecondLeft;
  world.score += world.lastTimeBonus;
  let stars = 1;
  if (world.mistakes === 0) stars += 1;
  if (world.timeLeftMs >= world.timeLimitMs * 0.35) stars += 1;
  world.lastStars = stars;
  const i = world.sceneIndex;
  world.progress.stars[i] = Math.max(world.progress.stars[i], stars);
  world.progress.unlocked = Math.max(world.progress.unlocked, Math.min(SCENES.length, i + 2));
  if (i === SCENES.length - 1) {
    world.progress.best = Math.max(world.progress.best, world.score);
    world.screen = 'win';
    sound.playWin();
  } else {
    world.screen = 'complete';
    sound.playComplete();
  }
  world.completedAt = now;
  saveProgress(world);
}

function timeUp(world) {
  world.screen = 'timeup';
  sound.playTimeUp();
}

// Advance timers and age effects. `now` is a performance.now()-style timestamp.
export function update(world, dtMs, now) {
  world.effects = world.effects.filter((e) => now - e.born < 1400);
  if (world.hintPulse && now > world.hintPulse.until) world.hintPulse = null;
  if (world.screen !== 'play' || world.frozen) return;
  const before = Math.ceil(world.timeLeftMs / 1000);
  world.timeLeftMs = Math.max(0, world.timeLeftMs - dtMs);
  const after = Math.ceil(world.timeLeftMs / 1000);
  if (after !== before && after <= 10 && after > 0) sound.playTick();
  if (world.timeLeftMs <= 0) timeUp(world);
}

export function totalStars(world) {
  return world.progress.stars.reduce((a, b) => a + b, 0);
}
