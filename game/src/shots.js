// Screenshot staging: ?shot=start|play|combo|end freezes the game in a composed mid-hunt
// moment — markers on the differences already found, several still hiding, the counter
// showing how many remain — so the maker can photograph real renders of the game's own code.
// The clock and animations freeze at a fixed instant; nothing here runs in normal play.

import { PANEL_RECTS } from './render.js';
import { SCENES } from './scenes.js';
import { startScene } from './world.js';

const STAGES = {
  // scene index, found count, score, seconds left, streak, lens panel + position, extras
  start: { scene: 0, found: 4, score: 640, secondsLeft: 161, streak: 2, lens: [1, 0.42, 0.62] },
  play: { scene: 2, found: 7, score: 1850, secondsLeft: 112, streak: 1, lens: [0, 0.3, 0.8], hint: true },
  combo: { scene: 4, found: 9, score: 3380, secondsLeft: 47, streak: 4, lens: [1, 0.74, 0.62], popup: true },
  end: { scene: 7, found: 10, score: 5210, secondsLeft: 19, streak: 3, lens: [0, 0.42, 0.55] },
};

export function stageShot(world, name) {
  const stage = STAGES[name];
  if (!stage) return false;
  const now = 100000;
  world.frozen = true;
  world.frozenNow = now;
  world.score = stage.score;
  startScene(world, stage.scene);
  world.score = stage.score;
  world.sceneStartScore = stage.score;
  const diffs = SCENES[stage.scene].diffs;
  // spread the finds across the panel so the markers read at a glance
  const order = [0, 5, 2, 8, 3, 10, 6, 1, 11, 4, 9, 7];
  for (let i = 0; i < stage.found; i++) {
    const diff = diffs[order[i]];
    world.found.add(diff.id);
    world.foundAt.set(diff.id, now - 4000);
  }
  world.timeLeftMs = stage.secondsLeft * 1000;
  world.streak = stage.streak;
  world.lastFindAt = now - 900;
  world.hintsLeft = stage.hint ? 2 : 3;
  if (stage.hint) {
    const target = diffs.find((d) => !world.found.has(d.id));
    world.hintPulse = { diff: target, until: now + 60000 };
  }
  if (stage.popup) {
    const last = diffs[order[stage.found - 1]];
    world.effects.push({
      kind: 'popup', x: last.x, y: last.y - 0.05, panel: 1, born: now - 260,
      text: '+200', color: '#ffd98a',
    });
    world.effects.push({ kind: 'burst', x: last.x, y: last.y, panel: 1, born: now - 260 });
  }
  const [panel, nx, ny] = stage.lens;
  const rect = PANEL_RECTS[panel];
  world.mouse.x = rect.x + nx * rect.w;
  world.mouse.y = rect.y + ny * rect.h;
  world.mouse.inside = true;
  world.lensOn = true;
  return true;
}
