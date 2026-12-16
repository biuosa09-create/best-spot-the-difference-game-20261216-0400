// Everything Lantern Row draws: the HUD with its big remaining counter, the twin panels with
// marker rings and the magnifier lens, the title and market-map screens, and the pause /
// clear / time-up / champion overlays. Panels themselves are pre-rendered paintings
// (see scenes.js); this file frames them and draws the game around them.

import { STAGE, PANEL, FONT, LENS, DIFFS_PER_SCENE } from './config.js';
import { SCENES } from './scenes.js';
import { scene, remaining, totalStars } from './world.js';
import { clamp, makeRng } from './random.js';

export const PANEL_RECTS = [
  { x: PANEL.leftX, y: PANEL.y, w: PANEL.w, h: PANEL.h },
  { x: PANEL.rightX, y: PANEL.y, w: PANEL.w, h: PANEL.h },
];

const INK = '#f3e9d2';
const GOLD = '#f6c453';
const GOLD_DEEP = '#d9a441';

function text(ctx, str, x, y, { size = 20, color = INK, align = 'left', font = FONT.ui, weight = '600', alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawButton(ctx, world, id, x, y, w, h, label, { primary = false, size = 21, disabled = false } = {}) {
  world._buttons.push({ id, x, y, w, h, disabled });
  const hover = !disabled && world.mouse.inside &&
    world.mouse.x >= x && world.mouse.x <= x + w && world.mouse.y >= y && world.mouse.y <= y + h;
  ctx.save();
  if (disabled) ctx.globalAlpha = 0.45;
  roundRectPath(ctx, x, y, w, h, 14);
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  if (primary) {
    grad.addColorStop(0, hover ? '#e4572e' : '#d94f3d');
    grad.addColorStop(1, hover ? '#c33d2e' : '#a83226');
  } else {
    grad.addColorStop(0, hover ? '#3d4470' : '#2e3460');
    grad.addColorStop(1, hover ? '#2e3460' : '#232850');
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = primary ? GOLD : 'rgba(246,196,83,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, {
    size, align: 'center', color: primary ? '#fff6e0' : INK, weight: '700',
  });
  ctx.restore();
}

export function render(ctx, world, assets, now) {
  world._buttons = [];
  drawBackdrop(ctx);
  if (world.screen === 'title') return drawTitle(ctx, world, assets, now);
  if (world.screen === 'map') return drawMap(ctx, world, assets, now);
  drawHud(ctx, world, now);
  drawPanels(ctx, world, assets, now);
  drawFooter(ctx, world, now);
  if (world.screen === 'pause') drawPause(ctx, world);
  if (world.screen === 'complete') drawComplete(ctx, world, now);
  if (world.screen === 'timeup') drawTimeUp(ctx, world);
  if (world.screen === 'win') drawWin(ctx, world, now);
}

function drawBackdrop(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, STAGE.h);
  grad.addColorStop(0, '#171a3d');
  grad.addColorStop(0.6, '#1e2148');
  grad.addColorStop(1, '#14122e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  // a scatter of tiny lantern glows along the top edge
  const rng = makeRng(99);
  for (let i = 0; i < 26; i++) {
    const x = rng() * STAGE.w;
    const y = rng() * 26;
    ctx.save();
    ctx.globalAlpha = 0.25 + rng() * 0.4;
    ctx.fillStyle = '#ffca7a';
    ctx.beginPath();
    ctx.arc(x, y, 2 + rng() * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- HUD

function drawHud(ctx, world, now) {
  const s = scene(world);
  text(ctx, `Scene ${world.sceneIndex + 1} of ${SCENES.length}`, 28, 26, { size: 15, color: '#b9bce0', weight: '600' });
  text(ctx, s.name, 28, 54, { size: 25, font: FONT.display, weight: '700', color: '#fff3c4' });

  // score
  text(ctx, 'SCORE', 392, 26, { size: 13, color: '#b9bce0', align: 'center' });
  text(ctx, String(world.score), 392, 54, { size: 27, align: 'center', weight: '800', color: '#ffffff' });

  drawCounter(ctx, world, now);
  drawTimer(ctx, world, now);

  drawButton(ctx, world, 'hint', 1046, 14, 104, 52,
    `Hint · ${world.hintsLeft}`, { size: 19, disabled: world.hintsLeft <= 0 || world.screen !== 'play' });
  drawButton(ctx, world, 'pause', 1160, 14, 92, 52, '❚❚', { size: 20, disabled: world.screen !== 'play' });
}

// The big remaining counter: the number the whole game is about, with a pip per difference.
function drawCounter(ctx, world, now) {
  const left = remaining(world);
  const x = 472;
  const y = 8;
  const w = 336;
  const h = 64;
  const urgent = left <= 3 && world.screen === 'play';
  const pulse = urgent ? 1 + Math.sin(now / 160) * 0.02 : 1;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(pulse, pulse);
  ctx.translate(-(x + w / 2), -(y + h / 2));
  roundRectPath(ctx, x, y, w, h, 18);
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#8e2f26');
  grad.addColorStop(1, '#6e2118');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, String(left), x + 52, y + h / 2 + 1, {
    size: 44, align: 'center', weight: '800', color: '#fff6e0', font: FONT.display,
  });
  text(ctx, left === 1 ? 'DIFFERENCE' : 'DIFFERENCES', x + 94, y + 24, { size: 16, weight: '800', color: '#ffd98a' });
  text(ctx, 'LEFT TO FIND', x + 94, y + 44, { size: 16, weight: '800', color: '#ffd98a' });
  // pips: filled gold for found, hollow for remaining
  for (let i = 0; i < DIFFS_PER_SCENE; i++) {
    const px = x + 226 + (i % 6) * 17;
    const py = y + 22 + Math.floor(i / 6) * 20;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    if (i < world.found.size) {
      ctx.fillStyle = GOLD;
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255,230,180,0.75)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawTimer(ctx, world, now) {
  const x = 812;
  const w = 216;
  const frac = clamp(world.timeLeftMs / world.timeLimitMs, 0, 1);
  const seconds = Math.ceil(world.timeLeftMs / 1000);
  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, '0');
  const low = seconds <= 30 && world.screen === 'play';
  text(ctx, 'TIME', x, 24, { size: 13, color: '#b9bce0' });
  text(ctx, `${mm}:${ss}`, x + w, 26, {
    size: 24, align: 'right', weight: '800',
    color: low && Math.floor(now / 400) % 2 === 0 ? '#ff8a70' : '#ffffff',
  });
  roundRectPath(ctx, x, 44, w, 14, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  if (frac > 0) {
    roundRectPath(ctx, x, 44, Math.max(14, w * frac), 14, 7);
    ctx.fillStyle = frac > 0.45 ? '#2e9d74' : frac > 0.22 ? '#e8a33d' : '#d94f3d';
    ctx.fill();
  }
}

// ---------------------------------------------------------------- panels

function drawPanels(ctx, world, assets, now) {
  const labels = ['ORIGINAL', 'THE TWIN'];
  for (let p = 0; p < 2; p++) {
    const r = PANEL_RECTS[p];
    // frame shadow + gold trim
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    roundRectPath(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 16);
    ctx.fillStyle = '#2a2140';
    ctx.fill();
    ctx.restore();
    ctx.save();
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.clip();
    ctx.drawImage(p === 0 ? assets.original : assets.twin, r.x, r.y, r.w, r.h);
    drawMarkers(ctx, world, p, now);
    drawEffects(ctx, world, p, now);
    if (world.hintPulse) drawHintPulse(ctx, world, p, now);
    ctx.restore();
    roundRectPath(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 16);
    ctx.strokeStyle = 'rgba(246,196,83,0.8)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // corner label tag
    const tagW = p === 0 ? 104 : 92;
    roundRectPath(ctx, r.x + 12, r.y + 12, tagW, 28, 9);
    ctx.fillStyle = 'rgba(20,16,40,0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,196,83,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, labels[p], r.x + 12 + tagW / 2, r.y + 27, {
      size: 14, align: 'center', weight: '800', color: '#ffd98a',
    });
  }
  if (world.screen === 'play') {
    drawLens(ctx, world, assets);
    if (world.crosshair.visible) drawCrosshair(ctx, world, now);
  }
}

function panelPoint(rect, nx, ny) {
  return [rect.x + nx * rect.w, rect.y + ny * rect.h];
}

function drawMarkers(ctx, world, panel, now) {
  const rect = PANEL_RECTS[panel];
  for (const diff of scene(world).diffs) {
    if (!world.found.has(diff.id)) continue;
    const [cx, cy] = panelPoint(rect, diff.x, diff.y);
    const age = now - (world.foundAt.get(diff.id) ?? now);
    const t = clamp(age / 320, 0, 1);
    const pop = 1 + Math.sin(t * Math.PI) * 0.35 * (1 - t);
    const radius = diff.r * rect.w * 0.95 * pop;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,16,40,0.65)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,246,224,0.85)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
}

function drawHintPulse(ctx, world, panel, now) {
  const rect = PANEL_RECTS[panel];
  const diff = world.hintPulse.diff;
  const [cx, cy] = panelPoint(rect, diff.x, diff.y);
  for (let i = 0; i < 2; i++) {
    const phase = ((now / 900) + i * 0.5) % 1;
    const radius = (diff.r * rect.w) * (0.7 + phase * 0.9);
    ctx.save();
    ctx.globalAlpha = (1 - phase) * 0.95;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe9b0';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, diff.r * rect.w * 0.55, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.restore();
}

function drawEffects(ctx, world, panel, now) {
  const rect = PANEL_RECTS[panel];
  for (const e of world.effects) {
    if (e.panel !== panel) continue;
    const age = (now - e.born) / 1000;
    const [cx, cy] = panelPoint(rect, e.x, e.y);
    if (e.kind === 'burst') {
      const t = clamp(age / 0.7, 0, 1);
      ctx.save();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const dist = 14 + t * 52;
        ctx.globalAlpha = (1 - t) * 0.95;
        ctx.fillStyle = i % 3 === 0 ? '#fff3c4' : GOLD;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 3.4 - t * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (e.kind === 'wrong') {
      const t = clamp(age / 0.8, 0, 1);
      const s = 15 * (1 + Math.sin(t * Math.PI) * 0.25);
      ctx.save();
      ctx.globalAlpha = 1 - t * 0.55;
      ctx.strokeStyle = '#ff6b52';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - s, cy - s);
      ctx.lineTo(cx + s, cy + s);
      ctx.moveTo(cx + s, cy - s);
      ctx.lineTo(cx - s, cy + s);
      ctx.stroke();
      ctx.restore();
    } else if (e.kind === 'popup') {
      const t = clamp(age / 1.15, 0, 1);
      text(ctx, e.text, cx, cy - t * 44, {
        size: 25, align: 'center', weight: '800', color: e.color, alpha: 1 - t * t,
      });
    }
  }
}

// The brass magnifier: follows the mouse over either panel, zooming the painting beneath it.
// Marker rings are redrawn inside the lens so finds stay marked under the glass.
function drawLens(ctx, world, assets) {
  if (!world.lensOn || !world.mouse.inside) return;
  const mx = world.mouse.x;
  const my = world.mouse.y;
  const panel = PANEL_RECTS.findIndex((r) => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h);
  if (panel === -1) return;
  const rect = PANEL_RECTS[panel];
  const img = panel === 0 ? assets.original : assets.twin;
  const scaleX = img.width / rect.w;
  const scaleY = img.height / rect.h;
  const srcW = (LENS.radius * 2 / LENS.zoom) * scaleX;
  const srcH = (LENS.radius * 2 / LENS.zoom) * scaleY;
  const srcX = clamp((mx - rect.x) * scaleX - srcW / 2, 0, img.width - srcW);
  const srcY = clamp((my - rect.y) * scaleY - srcH / 2, 0, img.height - srcH);
  const offX = (mx - rect.x) * scaleX - srcW / 2 - srcX;
  const offY = (my - rect.y) * scaleY - srcH / 2 - srcY;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(mx, my, LENS.radius, 0, Math.PI * 2);
  ctx.fillStyle = '#1a1735';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, LENS.radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(img, srcX, srcY, srcW, srcH,
    mx - LENS.radius + offX * LENS.zoom / scaleX,
    my - LENS.radius + offY * LENS.zoom / scaleY,
    LENS.radius * 2, LENS.radius * 2);
  // markers inside the glass
  for (const diff of scene(world).diffs) {
    if (!world.found.has(diff.id)) continue;
    const [px, py] = panelPoint(rect, diff.x, diff.y);
    const lx = mx + (px - mx) * LENS.zoom;
    const ly = my + (py - my) * LENS.zoom;
    if (Math.hypot(lx - mx, ly - my) > LENS.radius + diff.r * rect.w) continue;
    ctx.beginPath();
    ctx.arc(lx, ly, diff.r * rect.w * 0.95 * LENS.zoom, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  // glass sheen
  const sheen = ctx.createRadialGradient(mx - 30, my - 34, 4, mx, my, LENS.radius);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(mx - LENS.radius, my - LENS.radius, LENS.radius * 2, LENS.radius * 2);
  ctx.restore();
  // brass rim and handle
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, LENS.radius + 3, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD_DEEP;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(mx, my, LENS.radius + 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,230,170,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const hx = mx + Math.cos(Math.PI / 4) * (LENS.radius + 6);
  const hy = my + Math.sin(Math.PI / 4) * (LENS.radius + 6);
  ctx.beginPath();
  ctx.moveTo(hx, hy);
  ctx.lineTo(hx + 34, hy + 34);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawCrosshair(ctx, world, now) {
  const rect = PANEL_RECTS[world.crosshair.panel];
  const [cx, cy] = panelPoint(rect, world.crosshair.x, world.crosshair.y);
  const r = 26 + Math.sin(now / 220) * 2.5;
  ctx.save();
  ctx.strokeStyle = '#ffe9b0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r - 9, cy); ctx.lineTo(cx - 8, cy);
  ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + r + 9, cy);
  ctx.moveTo(cx, cy - r - 9); ctx.lineTo(cx, cy - 8);
  ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + r + 9);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- footer

function drawFooter(ctx, world, now) {
  const y = 678;
  text(ctx, 'Click a difference in either picture', 28, y - 14, { size: 17, color: '#d8daF2' });
  text(ctx, 'H hint · P pause · R restart · Z lens · arrows + Enter to play by keyboard', 28, y + 14,
    { size: 14.5, color: '#9aa0cc' });

  // streak meter, centre
  if (world.streak >= 1 && world.screen === 'play') {
    const label = `STREAK ${world.streak}`;
    text(ctx, label, STAGE.w / 2, y - 14, { size: 21, align: 'center', weight: '800', color: GOLD });
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(STAGE.w / 2 - 62 + i * 25, y + 14, 7, 0, Math.PI * 2);
      if (i < Math.min(world.streak, 6)) {
        ctx.fillStyle = i >= 3 ? '#e4572e' : GOLD;
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(246,196,83,0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  } else {
    text(ctx, scene(world).tagline, STAGE.w / 2, y, {
      size: 17, align: 'center', font: FONT.display, color: '#c9cbe8', weight: '600',
    });
  }

  text(ctx, `★ ${totalStars(world)} / ${SCENES.length * 3}`, 952, y, {
    size: 20, align: 'center', weight: '800', color: GOLD,
  });
  drawButton(ctx, world, 'lens', 1022, y - 24, 104, 48, world.lensOn ? 'Lens on' : 'Lens off', { size: 17 });
  drawButton(ctx, world, 'mute', 1138, y - 24, 114, 48, world.muted ? 'Sound off' : 'Sound on', { size: 17 });
}

// ---------------------------------------------------------------- title & map

function drawTitle(ctx, world, assets, now) {
  // the first scene's painting as a backdrop, dimmed
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.drawImage(assets.titleArt, 0, 0, STAGE.w, STAGE.h);
  ctx.restore();
  const shadeGrad = ctx.createLinearGradient(0, 0, 0, STAGE.h);
  shadeGrad.addColorStop(0, 'rgba(16,14,40,0.55)');
  shadeGrad.addColorStop(0.55, 'rgba(16,14,40,0.72)');
  shadeGrad.addColorStop(1, 'rgba(16,14,40,0.92)');
  ctx.fillStyle = shadeGrad;
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);

  // hanging lanterns along the top, gently swaying
  const lanternColors = ['#e4572e', '#f2b04a', '#e88ca0', '#2e9d94', '#e8a33d', '#c33d2e', '#b48ae0'];
  for (let i = 0; i < 7; i++) {
    const lx = 120 + i * 175 + Math.sin(now / 1400 + i * 1.3) * 7;
    const ly = 74 + (i % 2) * 26;
    ctx.strokeStyle = 'rgba(240,230,210,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, ly - 34);
    ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
    glow.addColorStop(0, 'rgba(255,195,105,0.5)');
    glow.addColorStop(1, 'rgba(255,195,105,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(lx, ly, 27, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = lanternColors[i];
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,20,10,0.45)';
    ctx.lineWidth = 1.6;
    for (let rib = -1; rib <= 1; rib++) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, Math.abs(rib * 12) + 1, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(lx - 9, ly - 29, 18, 6);
    ctx.fillRect(lx - 9, ly + 23, 18, 6);
  }

  text(ctx, 'LANTERN ROW', STAGE.w / 2, 232, {
    size: 92, align: 'center', font: FONT.display, weight: '800', color: '#fff3c4',
  });
  text(ctx, '— The Night Market Twins —', STAGE.w / 2, 292, {
    size: 31, align: 'center', font: FONT.display, color: GOLD, weight: '600',
  });
  text(ctx, 'Every stall on the row has a twin, and someone has been meddling with the copies.',
    STAGE.w / 2, 340, { size: 20, align: 'center', color: '#e8e6f5' });
  text(ctx, 'Spot all 12 differences in each of the 8 scenes before the lanterns burn down.',
    STAGE.w / 2, 370, { size: 20, align: 'center', color: '#e8e6f5' });

  drawButton(ctx, world, 'play', STAGE.w / 2 - 170, 412, 340, 68, '▶  Start the hunt', { primary: true, size: 27 });
  drawButton(ctx, world, 'map', STAGE.w / 2 - 170, 496, 340, 56, 'Market map', { size: 22 });

  const best = world.progress.best;
  const stars = totalStars(world);
  text(ctx,
    best > 0 || stars > 0
      ? `Best score ${best}   ·   ★ ${stars} / ${SCENES.length * 3}   ·   ${world.progress.unlocked} of ${SCENES.length} scenes unlocked`
      : '8 painted scenes · 96 differences · streaks, hints and a brass magnifier',
    STAGE.w / 2, 598, { size: 18, align: 'center', color: '#b9bce0' });
  text(ctx, 'Mouse or keyboard · H hint · P pause · Z lens · M sound',
    STAGE.w / 2, 634, { size: 15.5, align: 'center', color: '#8f94c4' });
  drawButton(ctx, world, 'mute', 1138, 648, 114, 48, world.muted ? 'Sound off' : 'Sound on', { size: 17 });
}

function drawMap(ctx, world, assets, now) {
  text(ctx, 'The Market Map', STAGE.w / 2, 58, {
    size: 44, align: 'center', font: FONT.display, weight: '800', color: '#fff3c4',
  });
  text(ctx, 'Eight corners of Lantern Row, twelve differences hiding in each twin.',
    STAGE.w / 2, 98, { size: 18, align: 'center', color: '#b9bce0' });
  const cardW = 292;
  const cardH = 238;
  const gapX = 18;
  const gapY = 20;
  const startX = (STAGE.w - cardW * 4 - gapX * 3) / 2;
  const startY = 128;
  SCENES.forEach((s, i) => {
    const cx = startX + (i % 4) * (cardW + gapX);
    const cy = startY + Math.floor(i / 4) * (cardH + gapY);
    const unlocked = i < world.progress.unlocked;
    world._buttons.push({ id: `scene:${i}`, x: cx, y: cy, w: cardW, h: cardH, disabled: !unlocked });
    const hover = unlocked && world.mouse.inside &&
      world.mouse.x >= cx && world.mouse.x <= cx + cardW &&
      world.mouse.y >= cy && world.mouse.y <= cy + cardH;
    ctx.save();
    roundRectPath(ctx, cx, cy, cardW, cardH, 16);
    ctx.fillStyle = hover ? '#2e3468' : '#232850';
    ctx.fill();
    ctx.strokeStyle = hover ? GOLD : 'rgba(246,196,83,0.45)';
    ctx.lineWidth = hover ? 3 : 2;
    ctx.stroke();
    // thumbnail
    ctx.save();
    roundRectPath(ctx, cx + 10, cy + 10, cardW - 20, 140, 10);
    ctx.clip();
    ctx.drawImage(assets.thumbs[i], cx + 10, cy + 10, cardW - 20, 140);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(14,12,34,0.72)';
      ctx.fillRect(cx + 10, cy + 10, cardW - 20, 140);
    }
    ctx.restore();
    text(ctx, `${i + 1}. ${s.name}`, cx + 16, cy + 172, { size: 19, weight: '700', color: '#fff3c4' });
    const mins = Math.floor(s.seconds / 60);
    const secs = String(s.seconds % 60).padStart(2, '0');
    text(ctx, unlocked ? `12 differences · ${mins}:${secs}` : 'Clear the scene before to unlock',
      cx + 16, cy + 198, { size: 15, color: '#b9bce0' });
    // stars
    for (let k = 0; k < 3; k++) {
      drawStar(ctx, cx + cardW - 78 + k * 30, cy + 196, 13,
        k < world.progress.stars[i] ? GOLD : 'rgba(255,255,255,0.18)');
    }
    if (!unlocked) {
      // a painted padlock over the dimmed thumbnail
      const lx = cx + cardW / 2;
      const ly = cy + 84;
      ctx.save();
      ctx.strokeStyle = '#f6c453';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(lx, ly - 14, 17, Math.PI, 0);
      ctx.stroke();
      roundRectPath(ctx, lx - 26, ly - 16, 52, 44, 8);
      ctx.fillStyle = '#d9a441';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lx, ly + 2, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#4a3220';
      ctx.fill();
      ctx.fillRect(lx - 3, ly + 2, 6, 13);
      ctx.restore();
    }
    ctx.restore();
  });
  void now;
  drawButton(ctx, world, 'title', 28, 648, 150, 48, '← Title', { size: 18 });
  text(ctx, `★ ${totalStars(world)} / ${SCENES.length * 3}   ·   Best score ${world.progress.best}`,
    STAGE.w / 2, 672, { size: 19, align: 'center', color: GOLD, weight: '700' });
}

export function drawStar(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- overlays

function overlayCard(ctx, w, h) {
  ctx.fillStyle = 'rgba(12,10,32,0.66)';
  ctx.fillRect(0, 0, STAGE.w, STAGE.h);
  const x = (STAGE.w - w) / 2;
  const y = (STAGE.h - h) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  roundRectPath(ctx, x, y, w, h, 22);
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#2b2f5e');
  grad.addColorStop(1, '#1e2148');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, x, y, w, h, 22);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  return { x, y, w, h };
}

function drawPause(ctx, world) {
  const card = overlayCard(ctx, 460, 420);
  const cx = STAGE.w / 2;
  text(ctx, 'Paused', cx, card.y + 58, { size: 42, align: 'center', font: FONT.display, weight: '800', color: '#fff3c4' });
  text(ctx, `${scene(world).name} · ${remaining(world)} differences left`, cx, card.y + 102,
    { size: 18, align: 'center', color: '#b9bce0' });
  drawButton(ctx, world, 'resume', cx - 150, card.y + 132, 300, 56, '▶  Keep hunting', { primary: true, size: 22 });
  drawButton(ctx, world, 'restart', cx - 150, card.y + 202, 300, 52, 'Restart scene', { size: 20 });
  drawButton(ctx, world, 'map', cx - 150, card.y + 266, 300, 52, 'Market map', { size: 20 });
  drawButton(ctx, world, 'lens', cx - 150, card.y + 330, 144, 48, world.lensOn ? 'Lens on' : 'Lens off', { size: 17 });
  drawButton(ctx, world, 'mute', cx + 6, card.y + 330, 144, 48, world.muted ? 'Sound off' : 'Sound on', { size: 17 });
}

function drawComplete(ctx, world, now) {
  const card = overlayCard(ctx, 540, 452);
  const cx = STAGE.w / 2;
  text(ctx, 'Scene Clear!', cx, card.y + 54, { size: 44, align: 'center', font: FONT.display, weight: '800', color: '#fff3c4' });
  text(ctx, scene(world).name, cx, card.y + 94, { size: 19, align: 'center', color: '#b9bce0' });
  // stars pop in one by one
  const age = now - (world.completedAt ?? now);
  for (let k = 0; k < 3; k++) {
    const t = clamp((age - 250 - k * 320) / 300, 0, 1);
    const scale = t <= 0 ? 0 : 1 + Math.sin(t * Math.PI) * 0.45;
    if (scale > 0) {
      drawStar(ctx, cx - 74 + k * 74, card.y + 152, 34 * scale,
        k < world.lastStars ? GOLD : 'rgba(255,255,255,0.16)');
    }
  }
  const rows = [
    ['Time bonus', `+${world.lastTimeBonus}`],
    ['Mistakes', String(world.mistakes)],
    ['Hints used', String(3 - world.hintsLeft)],
    ['Score', String(world.score)],
  ];
  rows.forEach(([label, value], i) => {
    const ry = card.y + 212 + i * 34;
    text(ctx, label, cx - 150, ry, { size: 19, color: '#b9bce0' });
    text(ctx, value, cx + 150, ry, { size: 19, align: 'right', weight: '800', color: '#ffffff' });
  });
  drawButton(ctx, world, 'map', card.x + 24, card.y + 356, 104, 58, 'Map', { size: 19 });
  drawButton(ctx, world, 'replay', card.x + 140, card.y + 356, 140, 58, 'Replay', { size: 19 });
  drawButton(ctx, world, 'next', card.x + 292, card.y + 356, 224, 58, 'Next scene  →', { primary: true, size: 22 });
}

function drawTimeUp(ctx, world) {
  const card = overlayCard(ctx, 520, 400);
  const cx = STAGE.w / 2;
  text(ctx, 'The Lanterns Dim…', cx, card.y + 58, { size: 40, align: 'center', font: FONT.display, weight: '800', color: '#fff3c4' });
  text(ctx, `You found ${world.found.size} of ${DIFFS_PER_SCENE} differences in ${scene(world).name}.`,
    cx, card.y + 108, { size: 19, align: 'center', color: '#d8daf2' });
  const missed = scene(world).diffs.filter((d) => !world.found.has(d.id));
  text(ctx, 'Still hiding:', cx, card.y + 146, { size: 16, align: 'center', color: '#9aa0cc', weight: '700' });
  missed.slice(0, 3).forEach((d, i) => {
    text(ctx, `· ${d.what}`, cx, card.y + 176 + i * 28, { size: 17, align: 'center', color: '#ffd98a' });
  });
  if (missed.length > 3) {
    text(ctx, `…and ${missed.length - 3} more`, cx, card.y + 176 + 3 * 28,
      { size: 16, align: 'center', color: '#9aa0cc' });
  }
  drawButton(ctx, world, 'retry', cx - 160, card.y + 300, 320, 58, '↻  Try again', { primary: true, size: 23 });
  drawButton(ctx, world, 'map', card.x + 24, card.y + 300, 110, 58, 'Map', { size: 19 });
}

function drawWin(ctx, world, now) {
  // confetti over the final scene
  const rng = makeRng(2026);
  const colors = ['#e4572e', '#f2b04a', '#2e9d94', '#e88ca0', '#b48ae0', '#ffe9b0'];
  for (let i = 0; i < 110; i++) {
    const seedX = rng() * STAGE.w;
    const speed = 55 + rng() * 90;
    const drift = Math.sin(now / 700 + i) * 26;
    const y = ((rng() * STAGE.h + (now / 1000) * speed) % (STAGE.h + 30)) - 15;
    ctx.save();
    ctx.translate(seedX + drift, y);
    ctx.rotate(now / 500 + i * 1.7);
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.9;
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
  const card = overlayCard(ctx, 580, 470);
  const cx = STAGE.w / 2;
  text(ctx, 'Festival Champion!', cx, card.y + 60, { size: 46, align: 'center', font: FONT.display, weight: '800', color: '#fff3c4' });
  text(ctx, 'Every twin on Lantern Row has been set right.', cx, card.y + 104,
    { size: 19, align: 'center', color: '#d8daf2' });
  for (let k = 0; k < 3; k++) {
    drawStar(ctx, cx - 74 + k * 74, card.y + 162, 34,
      k < world.lastStars ? GOLD : 'rgba(255,255,255,0.16)');
  }
  const rows = [
    ['Final score', String(world.score)],
    ['Best score', String(world.progress.best)],
    ['Stars', `★ ${totalStars(world)} / ${SCENES.length * 3}`],
    ['Differences found', `${SCENES.length * DIFFS_PER_SCENE} / ${SCENES.length * DIFFS_PER_SCENE}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = card.y + 222 + i * 34;
    text(ctx, label, cx - 170, ry, { size: 19, color: '#b9bce0' });
    text(ctx, value, cx + 170, ry, { size: 19, align: 'right', weight: '800', color: '#ffffff' });
  });
  drawButton(ctx, world, 'again', cx - 170, card.y + 374, 340, 58, '↻  Walk the row again', { primary: true, size: 22 });
  drawButton(ctx, world, 'map', card.x + 24, card.y + 374, 110, 58, 'Map', { size: 19 });
}
