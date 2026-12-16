// Lantern Row — layout, timing and scoring constants for the night-market spot-the-difference game.
// The stage is a fixed 1280x720 logical canvas, scaled to fit the window; every scene is painted
// into a panel of PANEL.w x PANEL.h logical pixels and pre-rendered at PANEL_SCALE for the lens.

export const STAGE = { w: 1280, h: 720 };

export const PANEL = { w: 592, h: 536, y: 92, leftX: 28, rightX: 660 };
export const PANEL_SCALE = 2; // offscreen pre-render resolution multiplier (crisp magnifier)

export const HUD = { h: 80 };
export const FOOT = { y: 640, h: 80 };

export const DIFFS_PER_SCENE = 12;
export const HINTS_PER_SCENE = 3;

export const SCORE = {
  find: 100,          // base points for spotting a difference
  streakStep: 25,     // extra points per streak level
  streakCap: 6,       // streak levels that still add points
  streakWindowMs: 7000,
  wrong: -25,         // points lost on a wrong click
  wrongSeconds: 3,    // seconds lost on a wrong click
  hint: -50,          // points a hint costs
  perSecondLeft: 10,  // time bonus per second remaining when a scene is cleared
};

export const LENS = { radius: 78, zoom: 1.85 };

export const STORAGE_KEY = 'lantern-row-v1';

export const FONT = {
  display: '"Georgia", "Times New Roman", serif',
  ui: '"Trebuchet MS", "Segoe UI", Verdana, sans-serif',
};
