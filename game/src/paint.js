// Painted primitives for Lantern Row. Every scene is drawn with canvas paths — no images, no
// emoji, no fonts in the artwork. A G wraps the 2d context and works in panel-normalised
// coordinates: x and y run 0..1 across the panel, radii are in x-units so circles stay round.
// Scene painters compose these primitives; the twin panel is the same painting with twelve
// deliberate changes worked in (see scenes.js).

import { makeRng, rngRange } from './random.js';

export class G {
  constructor(ctx, w, h) {
    this.c = ctx;
    this.w = w;
    this.h = h;
  }
  X(x) { return x * this.w; }
  Y(y) { return y * this.h; }
  R(r) { return r * this.w; }

  fill(color) { this.c.fillStyle = color; }
  stroke(color, width) { this.c.strokeStyle = color; this.c.lineWidth = width; }
  alpha(a) { this.c.globalAlpha = a; }

  rect(x, y, w, h, color) {
    this.c.fillStyle = color;
    this.c.fillRect(this.X(x), this.Y(y), this.X(w), this.Y(h));
  }
  roundRect(x, y, w, h, r, color) {
    const c = this.c;
    c.beginPath();
    c.roundRect(this.X(x), this.Y(y), this.X(w), this.Y(h), this.R(r));
    c.fillStyle = color;
    c.fill();
  }
  circle(x, y, r, color) {
    const c = this.c;
    c.beginPath();
    c.arc(this.X(x), this.Y(y), this.R(r), 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  ellipse(x, y, rx, ry, color, rot = 0) {
    const c = this.c;
    c.beginPath();
    c.ellipse(this.X(x), this.Y(y), this.R(rx), this.R(ry), rot, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  ring(x, y, r, color, width) {
    const c = this.c;
    c.beginPath();
    c.arc(this.X(x), this.Y(y), this.R(r), 0, Math.PI * 2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  line(x1, y1, x2, y2, color, width) {
    const c = this.c;
    c.beginPath();
    c.moveTo(this.X(x1), this.Y(y1));
    c.lineTo(this.X(x2), this.Y(y2));
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.stroke();
  }
  poly(points, color) {
    const c = this.c;
    c.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? c.moveTo(this.X(x), this.Y(y)) : c.lineTo(this.X(x), this.Y(y))));
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  glow(x, y, r, color, strength = 0.5) {
    const c = this.c;
    const grad = c.createRadialGradient(this.X(x), this.Y(y), 0, this.X(x), this.Y(y), this.R(r));
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    c.save();
    c.globalAlpha = strength;
    c.fillStyle = grad;
    c.beginPath();
    c.arc(this.X(x), this.Y(y), this.R(r), 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  vGrad(x, y, w, h, stops) {
    const c = this.c;
    const grad = c.createLinearGradient(0, this.Y(y), 0, this.Y(y + h));
    for (const [at, color] of stops) grad.addColorStop(at, color);
    c.fillStyle = grad;
    c.fillRect(this.X(x), this.Y(y), this.X(w), this.Y(h));
  }
}

// ---------- sky, moon, distant rooftops ----------

export function paintSky(g, top, mid, low, seed, starCount = 90) {
  g.vGrad(0, 0, 1, 0.72, [[0, top], [0.55, mid], [1, low]]);
  const rng = makeRng(seed);
  for (let i = 0; i < starCount; i++) {
    const x = rng();
    const y = rng() * 0.42;
    const r = 0.0016 + rng() * 0.0022;
    g.alpha(0.35 + rng() * 0.65);
    g.circle(x, y, r, '#fff7dd');
  }
  g.alpha(1);
}

export function paintMoon(g, x, y, r, phase = 1) {
  g.glow(x, y, r * 3.4, 'rgba(255,240,200,0.55)', 0.55);
  g.circle(x, y, r, '#f7ead0');
  g.circle(x - r * 0.35, y - r * 0.2, r * 0.16, '#e8d5ae');
  g.circle(x + r * 0.3, y + r * 0.35, r * 0.12, '#e8d5ae');
  g.circle(x + r * 0.45, y - r * 0.45, r * 0.09, '#ecd9b4');
  if (phase < 1) {
    // bite taken out of the moon: a sky-coloured disc sliding across it
    g.circle(x + r * (1.6 - phase * 1.5), y - r * 0.25, r * 0.92, 'rgba(24,26,58,0.96)');
  }
}

export function paintRooftops(g, seed, color, windowColor, baseY = 0.46) {
  const rng = makeRng(seed);
  let x = -0.02;
  while (x < 1.02) {
    const w = rngRange(rng, 0.09, 0.17);
    const top = baseY - rngRange(rng, 0.1, 0.3);
    g.rect(x, top, w, baseY - top + 0.02, color);
    // tiled roof cap with upturned eaves
    g.poly([[x - 0.012, top + 0.012], [x + w / 2, top - 0.035], [x + w + 0.012, top + 0.012],
            [x + w - 0.008, top + 0.02], [x + 0.008, top + 0.02]], color);
    // a few lit windows
    const cols = Math.max(1, Math.floor(w / 0.035));
    const rows = Math.max(1, Math.floor((baseY - top) / 0.07));
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        if (rng() < 0.42) {
          g.alpha(0.5 + rng() * 0.5);
          g.rect(x + 0.012 + i * 0.035, top + 0.035 + j * 0.07, 0.016, 0.026, windowColor);
        }
      }
    }
    g.alpha(1);
    x += w + rngRange(rng, 0.002, 0.02);
  }
}

// ---------- buildings, signs, awnings ----------

export function paintFacade(g, x, y, w, h, wall, trim, seed, litRatio = 0.55) {
  g.rect(x, y, w, h, wall);
  g.rect(x, y, w, 0.014, trim);
  const rng = makeRng(seed);
  const cols = Math.max(2, Math.floor(w / 0.075));
  const rows = Math.max(1, Math.floor(h / 0.13));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const wx = x + 0.02 + i * ((w - 0.04) / cols);
      const wy = y + 0.035 + j * ((h - 0.05) / rows);
      const lit = rng() < litRatio;
      g.rect(wx - 0.004, wy - 0.005, 0.046, 0.072, trim);
      g.rect(wx, wy, 0.038, 0.062, lit ? '#ffd98a' : '#2c2a4a');
      if (lit) {
        g.alpha(0.35);
        g.rect(wx, wy, 0.038, 0.02, '#fff3c4');
        g.alpha(1);
      }
      g.line(wx + 0.019, wy, wx + 0.019, wy + 0.062, trim, 2);
      g.line(wx, wy + 0.031, wx + 0.038, wy + 0.031, trim, 2);
    }
  }
}

// A vertical hanging sign board with painted brush-stroke glyphs (abstract, no letters).
export function paintSignBoard(g, x, y, w, h, board, glyph, glyphCount = 3, flip = false) {
  g.roundRect(x, y, w, h, 0.008, board);
  g.c.save();
  g.stroke('rgba(0,0,0,0.35)', 2);
  g.c.beginPath();
  g.c.roundRect(g.X(x) + 3, g.Y(y) + 3, g.X(w) - 6, g.Y(h) - 6, g.R(0.006));
  g.c.stroke();
  g.c.restore();
  const rng = makeRng(Math.floor(x * 10000) + glyphCount * 77 + (flip ? 5000 : 0));
  for (let i = 0; i < glyphCount; i++) {
    const cy = y + (h / glyphCount) * (i + 0.5);
    paintGlyph(g, x + w / 2, cy, Math.min(w * 0.62, h / glyphCount * 0.62), glyph, rng);
  }
}

export function paintGlyph(g, cx, cy, size, color, rng) {
  const s = size / 2;
  const strokes = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < strokes; i++) {
    const kind = rng();
    if (kind < 0.45) {
      const yy = cy - s + rng() * size;
      g.line(cx - s * rngRange(rng, 0.4, 1), yy, cx + s * rngRange(rng, 0.4, 1), yy + (rng() - 0.5) * s * 0.3, color, Math.max(2, size * g.w * 0.09));
    } else if (kind < 0.8) {
      const xx = cx - s + rng() * size;
      g.line(xx, cy - s * rngRange(rng, 0.4, 1), xx + (rng() - 0.5) * s * 0.3, cy + s * rngRange(rng, 0.4, 1), color, Math.max(2, size * g.w * 0.09));
    } else {
      g.line(cx - s * 0.7, cy + s * 0.6, cx + s * 0.7, cy - s * 0.6, color, Math.max(2, size * g.w * 0.08));
    }
  }
  if (rng() < 0.5) g.circle(cx + (rng() - 0.5) * size, cy + (rng() - 0.5) * size, size * 0.09, color);
}

// Striped shop awning with a scalloped valance.
export function paintAwning(g, x, y, w, h, colorA, colorB, stripes = 7) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    g.poly([[x + i * sw, y], [x + (i + 1) * sw, y],
            [x + (i + 1) * sw + 0.012, y + h], [x + i * sw + 0.012, y + h]],
           i % 2 === 0 ? colorA : colorB);
    g.ellipse(x + (i + 0.5) * sw + 0.012, y + h, sw / 2, 0.014, i % 2 === 0 ? colorA : colorB);
  }
  g.alpha(0.18);
  g.rect(x, y + h + 0.008, w + 0.02, 0.02, '#000000');
  g.alpha(1);
}

// ---------- lanterns and lights ----------

export function paintLantern(g, x, y, r, body, rib = 'rgba(90,20,10,0.45)', lit = true) {
  if (lit) g.glow(x, y, r * 2.6, 'rgba(255,190,90,0.5)', 0.5);
  g.line(x, y - r * 1.55, x, y - r * 0.95, 'rgba(20,16,30,0.8)', 2);
  g.ellipse(x, y, r, r * 0.88, lit ? body : shade(body, -55));
  // ribs
  g.c.save();
  g.c.beginPath();
  g.c.ellipse(g.X(x), g.Y(y), g.R(r), g.R(r * 0.88), 0, 0, Math.PI * 2);
  g.c.clip();
  for (let i = -2; i <= 2; i++) {
    g.c.beginPath();
    g.c.ellipse(g.X(x), g.Y(y), Math.abs(g.R(r * i * 0.42)) + 1, g.R(r * 0.88), 0, 0, Math.PI * 2);
    g.c.strokeStyle = rib;
    g.c.lineWidth = 1.6;
    g.c.stroke();
  }
  if (lit) {
    g.alpha(0.55);
    g.ellipse(x - r * 0.3, y - r * 0.3, r * 0.34, r * 0.26, '#fff2cf');
    g.alpha(1);
  }
  g.c.restore();
  g.rect(x - r * 0.34, y - r * 1.02, r * 0.68, r * 0.16, '#8a5a2b');
  g.rect(x - r * 0.34, y + r * 0.86, r * 0.68, r * 0.16, '#8a5a2b');
  // tassel
  g.line(x, y + r * 1.02, x, y + r * 1.5, '#d9a441', 2.5);
  g.poly([[x - r * 0.16, y + r * 1.5], [x + r * 0.16, y + r * 1.5], [x, y + r * 1.95]], '#c33d2e');
}

// A sagging string of small round bulbs between two points.
export function paintStringLights(g, x1, y1, x2, y2, sag, bulbs, colors, seed, skipIndex = -1) {
  const rng = makeRng(seed);
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag]);
  }
  g.c.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? g.c.moveTo(g.X(x), g.Y(y)) : g.c.lineTo(g.X(x), g.Y(y))));
  g.c.strokeStyle = 'rgba(16,14,28,0.85)';
  g.c.lineWidth = 2;
  g.c.stroke();
  for (let i = 0; i < bulbs; i++) {
    if (i === skipIndex) continue;
    const t = (i + 0.5) / bulbs;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    const color = colors[i % colors.length];
    g.line(x, y, x, y + 0.016, 'rgba(16,14,28,0.85)', 2);
    g.glow(x, y + 0.028, 0.032, 'rgba(255,200,110,0.45)', 0.45);
    g.circle(x, y + 0.028, 0.0105, color);
    g.circle(x - 0.003, y + 0.024, 0.0035, 'rgba(255,255,255,0.85)');
  }
  void rng;
}

// Triangle bunting flags along a sagging line.
export function paintBunting(g, x1, y1, x2, y2, sag, flags, colors, missingIndex = -1) {
  g.c.beginPath();
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    i === 0 ? g.c.moveTo(g.X(x), g.Y(y)) : g.c.lineTo(g.X(x), g.Y(y));
  }
  g.c.strokeStyle = 'rgba(16,14,28,0.85)';
  g.c.lineWidth = 2;
  g.c.stroke();
  for (let i = 0; i < flags; i++) {
    if (i === missingIndex) continue;
    const t0 = i / flags;
    const t1 = (i + 0.82) / flags;
    const tm = (t0 + t1) / 2;
    const px = (t) => x1 + (x2 - x1) * t;
    const py = (t) => y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    g.poly([[px(t0), py(t0)], [px(t1), py(t1)], [px(tm), py(tm) + 0.052]], colors[i % colors.length]);
  }
}

// ---------- stalls and goods ----------

export function paintStall(g, x, y, w, h, wood, counterColor) {
  // posts
  g.rect(x + 0.008, y, 0.014, h, wood);
  g.rect(x + w - 0.022, y, 0.014, h, wood);
  // counter box
  const cy = y + h * 0.52;
  g.rect(x, cy, w, h * 0.48, counterColor);
  g.rect(x - 0.008, cy - 0.014, w + 0.016, 0.02, shade(counterColor, 26));
  // plank lines on the counter front
  g.alpha(0.25);
  for (let i = 1; i < 4; i++) g.line(x + 0.01, cy + (h * 0.48 * i) / 4, x + w - 0.01, cy + (h * 0.48 * i) / 4, '#000000', 2);
  g.alpha(1);
  return cy; // counter top y (normalised)
}

export function paintCrate(g, x, y, w, h, wood = '#9a6a38') {
  g.rect(x, y, w, h, wood);
  g.alpha(0.35);
  g.line(x, y, x + w, y + h, '#000000', 2.5);
  g.line(x + w, y, x, y + h, '#000000', 2.5);
  g.alpha(1);
  g.c.strokeStyle = shade(wood, -34);
  g.c.lineWidth = 3;
  g.c.strokeRect(g.X(x), g.Y(y), g.X(w), g.Y(h));
}

export function paintBarrel(g, x, y, w, h, wood = '#7d5230') {
  g.c.beginPath();
  g.c.moveTo(g.X(x + w * 0.12), g.Y(y));
  g.c.quadraticCurveTo(g.X(x - w * 0.06), g.Y(y + h / 2), g.X(x + w * 0.12), g.Y(y + h));
  g.c.lineTo(g.X(x + w * 0.88), g.Y(y + h));
  g.c.quadraticCurveTo(g.X(x + w * 1.06), g.Y(y + h / 2), g.X(x + w * 0.88), g.Y(y));
  g.c.closePath();
  g.c.fillStyle = wood;
  g.c.fill();
  g.ellipse(x + w / 2, y, w * 0.38, 0.012, shade(wood, 30));
  g.alpha(0.5);
  g.line(x + w * 0.02, y + h * 0.22, x + w * 0.98, y + h * 0.22, '#3a2a1a', 3);
  g.line(x + w * 0.02, y + h * 0.78, x + w * 0.98, y + h * 0.78, '#3a2a1a', 3);
  g.alpha(1);
}

export function paintJar(g, x, y, w, h, body, lid = '#5d3a1e') {
  g.c.beginPath();
  g.c.moveTo(g.X(x + w * 0.3), g.Y(y));
  g.c.quadraticCurveTo(g.X(x), g.Y(y + h * 0.35), g.X(x + w * 0.06), g.Y(y + h));
  g.c.lineTo(g.X(x + w * 0.94), g.Y(y + h));
  g.c.quadraticCurveTo(g.X(x + w), g.Y(y + h * 0.35), g.X(x + w * 0.7), g.Y(y));
  g.c.closePath();
  g.c.fillStyle = body;
  g.c.fill();
  g.ellipse(x + w / 2, y, w * 0.3, 0.01, lid);
  g.alpha(0.4);
  g.ellipse(x + w * 0.3, y + h * 0.45, w * 0.1, h * 0.28, '#ffffff');
  g.alpha(1);
}

export function paintBottle(g, x, y, w, h, body) {
  g.roundRect(x, y + h * 0.34, w, h * 0.66, 0.006, body);
  g.rect(x + w * 0.34, y + h * 0.1, w * 0.32, h * 0.3, body);
  g.rect(x + w * 0.3, y, w * 0.4, h * 0.12, '#8a5a2b');
  g.alpha(0.45);
  g.rect(x + w * 0.14, y + h * 0.42, w * 0.16, h * 0.5, '#ffffff');
  g.alpha(1);
  g.roundRect(x + w * 0.18, y + h * 0.58, w * 0.64, h * 0.24, 0.003, '#f3e2bb');
}

// A pyramid pile of round fruit on a tray.
export function paintFruitPile(g, cx, baseY, r, colors, rows = 3, missingTop = false) {
  for (let row = 0; row < rows; row++) {
    const count = rows - row;
    const y = baseY - r * 0.82 * row - r;
    for (let i = 0; i < count; i++) {
      if (missingTop && row === rows - 1) continue;
      const x = cx + (i - (count - 1) / 2) * r * 1.72;
      const color = colors[(row * 3 + i) % colors.length];
      g.circle(x, y, r, color);
      g.circle(x - r * 0.32, y - r * 0.34, r * 0.3, 'rgba(255,255,255,0.4)');
      g.ellipse(x + r * 0.18, y - r * 0.92, r * 0.34, r * 0.14, '#4e7d3a', -0.5);
    }
  }
}

export function paintFlowerBucket(g, x, y, w, h, bucket, blooms, seed, bloomCount = 7) {
  const rng = makeRng(seed);
  for (let i = 0; i < bloomCount; i++) {
    const bx = x + w * (0.14 + 0.72 * (i / Math.max(1, bloomCount - 1))) + (rng() - 0.5) * 0.01;
    const by = y - h * rngRange(rng, 0.32, 0.62);
    g.line(x + w / 2, y + h * 0.2, bx, by, '#3f6b34', 2.5);
    paintBloom(g, bx, by, 0.016 + rng() * 0.006, blooms[i % blooms.length]);
  }
  g.poly([[x, y], [x + w, y], [x + w * 0.86, y + h], [x + w * 0.14, y + h]], bucket);
  g.ellipse(x + w / 2, y, w / 2, 0.011, shade(bucket, 34));
}

export function paintBloom(g, x, y, r, petal, center = '#f6c453') {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    g.ellipse(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.52, r * 0.34, petal, a);
  }
  g.circle(x, y, r * 0.42, center);
}

export function paintFabricBolt(g, x, y, w, h, color, pattern = 'stripe') {
  g.roundRect(x, y, w, h, 0.008, color);
  g.c.save();
  g.c.beginPath();
  g.c.roundRect(g.X(x), g.Y(y), g.X(w), g.Y(h), g.R(0.008));
  g.c.clip();
  if (pattern === 'stripe') {
    g.alpha(0.35);
    for (let i = 0; i < 5; i++) g.rect(x + (w / 5) * i, y, w / 10, h, '#ffffff');
    g.alpha(1);
  } else if (pattern === 'dot') {
    g.alpha(0.5);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      g.circle(x + w * (0.16 + i * 0.23), y + h * (0.2 + j * 0.3), 0.006, '#ffffff');
    }
    g.alpha(1);
  } else if (pattern === 'wave') {
    g.alpha(0.4);
    for (let j = 0; j < 3; j++) {
      g.c.beginPath();
      for (let i = 0; i <= 20; i++) {
        const px = x + (w * i) / 20;
        const py = y + h * (0.22 + j * 0.28) + Math.sin(i * 1.4) * 0.006;
        i === 0 ? g.c.moveTo(g.X(px), g.Y(py)) : g.c.lineTo(g.X(px), g.Y(py));
      }
      g.c.strokeStyle = '#ffffff';
      g.c.lineWidth = 2.5;
      g.c.stroke();
    }
    g.alpha(1);
  }
  g.c.restore();
  g.ellipse(x + w / 2, y + 0.004, w / 2, 0.01, shade(color, 40));
  g.ellipse(x + w / 2, y + 0.004, w * 0.2, 0.005, shade(color, -30));
}

export function paintBookStack(g, x, baseY, w, colors, count = 4, seed = 7) {
  const rng = makeRng(seed);
  let y = baseY;
  for (let i = 0; i < count; i++) {
    const bh = 0.026 + rng() * 0.01;
    const bw = w * rngRange(rng, 0.86, 1);
    const bx = x + (w - bw) / 2 + (rng() - 0.5) * 0.008;
    y -= bh;
    g.roundRect(bx, y, bw, bh, 0.004, colors[i % colors.length]);
    g.rect(bx + bw * 0.08, y + bh * 0.22, bw * 0.84, bh * 0.56, '#f1e4c3');
    g.rect(bx, y, bw * 0.07, bh, shade(colors[i % colors.length], -36));
  }
  return y;
}

export function paintScroll(g, x, y, w, h, paper = '#f1e4c3', ink = '#4a3a5e') {
  g.rect(x, y, w, h, paper);
  g.rect(x - 0.006, y - 0.008, w + 0.012, 0.014, '#7d5230');
  g.rect(x - 0.006, y + h - 0.006, w + 0.012, 0.014, '#7d5230');
  const rng = makeRng(Math.floor(x * 9999));
  // a little ink landscape: mountains, a sun, birds
  g.circle(x + w * 0.72, y + h * 0.24, w * 0.11, '#c33d2e');
  g.poly([[x + w * 0.08, y + h * 0.78], [x + w * 0.38, y + h * 0.4], [x + w * 0.62, y + h * 0.78]], ink);
  g.alpha(0.65);
  g.poly([[x + w * 0.42, y + h * 0.82], [x + w * 0.68, y + h * 0.52], [x + w * 0.94, y + h * 0.82]], ink);
  g.alpha(1);
  for (let i = 0; i < 3; i++) {
    const bx = x + w * (0.18 + i * 0.16);
    const by = y + h * (0.18 + (i % 2) * 0.07);
    g.c.beginPath();
    g.c.arc(g.X(bx - 0.012), g.Y(by), g.R(0.012), Math.PI * 1.15, Math.PI * 1.85);
    g.c.arc(g.X(bx + 0.012), g.Y(by), g.R(0.012), Math.PI * 1.15, Math.PI * 1.85);
    g.c.strokeStyle = ink;
    g.c.lineWidth = 2;
    g.c.stroke();
  }
  void rng;
}

export function paintSteamerStack(g, cx, baseY, w, tiers = 3, topOpen = false) {
  const th = 0.042;
  for (let i = 0; i < tiers; i++) {
    const y = baseY - th * (i + 1);
    g.roundRect(cx - w / 2, y, w, th, 0.01, i % 2 ? '#c9a15e' : '#d9b878');
    g.alpha(0.3);
    for (let j = 1; j < 6; j++) g.line(cx - w / 2 + (w / 6) * j, y + 0.004, cx - w / 2 + (w / 6) * j, y + th - 0.004, '#7d5a26', 2);
    g.alpha(1);
    g.rect(cx - w / 2, y + th - 0.008, w, 0.008, '#a87f42');
  }
  const topY = baseY - th * tiers;
  if (topOpen) {
    g.ellipse(cx, topY, w / 2, 0.016, '#8a6a34');
    for (let i = -1; i <= 1; i++) {
      g.ellipse(cx + i * w * 0.26, topY - 0.012, w * 0.13, 0.02, '#fdf6e3');
      g.circle(cx + i * w * 0.26, topY - 0.026, 0.007, '#e8d9b0');
    }
  } else {
    g.c.beginPath();
    g.c.ellipse(g.X(cx), g.Y(topY), g.R(w / 2), g.R(0.045), 0, Math.PI, 0);
    g.c.fillStyle = '#e2c184';
    g.c.fill();
    g.circle(cx, topY - 0.045, 0.011, '#8a5a2b');
  }
  return topY;
}

export function paintKite(g, x, y, s, colorA, colorB, tail = true) {
  g.poly([[x, y - s], [x + s * 0.72, y], [x, y + s * 1.15], [x - s * 0.72, y]], colorA);
  g.poly([[x, y - s], [x + s * 0.72, y], [x, y]], colorB);
  g.poly([[x, y + s * 1.15], [x - s * 0.72, y], [x, y]], colorB);
  g.line(x, y - s, x, y + s * 1.15, 'rgba(40,26,16,0.55)', 2);
  g.line(x - s * 0.72, y, x + s * 0.72, y, 'rgba(40,26,16,0.55)', 2);
  if (tail) {
    let px = x;
    let py = y + s * 1.15;
    for (let i = 0; i < 5; i++) {
      const nx = px + Math.sin(i * 1.7) * s * 0.34;
      const ny = py + s * 0.42;
      g.line(px, py, nx, ny, 'rgba(240,230,210,0.8)', 1.8);
      g.poly([[nx - s * 0.16, ny], [nx + s * 0.16, ny], [nx, ny + s * 0.24]], i % 2 ? colorA : colorB);
      px = nx;
      py = ny;
    }
  }
}

export function paintPinwheel(g, x, y, r, colors, angle = 0.4) {
  g.line(x, y, x, y + r * 2.6, '#8a5a2b', 3);
  for (let i = 0; i < 6; i++) {
    const a = angle + (i / 6) * Math.PI * 2;
    const a2 = a + 0.62;
    g.poly([[x, y],
            [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.905],
            [x + Math.cos(a2) * r * 0.62, y + Math.sin(a2) * r * 0.56]], colors[i % colors.length]);
  }
  g.circle(x, y, r * 0.16, '#f6c453');
}

export function paintTeapot(g, x, y, s, body) {
  g.ellipse(x, y, s, s * 0.78, body);
  g.poly([[x + s * 0.8, y - s * 0.1], [x + s * 1.5, y - s * 0.62], [x + s * 0.95, y + s * 0.28]], body);
  g.c.beginPath();
  g.c.arc(g.X(x - s * 0.95), g.Y(y), g.R(s * 0.52), Math.PI * 0.55, Math.PI * 1.5);
  g.c.strokeStyle = body;
  g.c.lineWidth = Math.max(3, s * g.w * 0.22);
  g.c.stroke();
  g.ellipse(x, y - s * 0.72, s * 0.42, s * 0.2, shade(body, 26));
  g.circle(x, y - s * 0.92, s * 0.17, '#8a5a2b');
  g.alpha(0.4);
  g.ellipse(x - s * 0.34, y - s * 0.26, s * 0.3, s * 0.2, '#ffffff');
  g.alpha(1);
}

export function paintCup(g, x, y, s, color) {
  g.poly([[x - s, y - s * 0.7], [x + s, y - s * 0.7], [x + s * 0.72, y + s * 0.55], [x - s * 0.72, y + s * 0.55]], color);
  g.ellipse(x, y - s * 0.7, s, s * 0.3, '#7a4a21');
  g.ellipse(x, y - s * 0.7, s * 0.72, s * 0.2, '#9c6228');
}

// ---------- people and animals (painted silhouettes with colour) ----------

export function paintPerson(g, x, groundY, h, coat, skin = '#e8b48c', hat = null, bag = null, facing = 1) {
  const headR = h * 0.085;
  const headY = groundY - h + headR;
  // legs
  g.line(x - h * 0.05, groundY - h * 0.34, x - h * 0.075, groundY, shade(coat, -46), Math.max(3, h * g.w * 0.055));
  g.line(x + h * 0.05, groundY - h * 0.34, x + h * 0.09, groundY, shade(coat, -46), Math.max(3, h * g.w * 0.055));
  // coat body
  g.poly([[x - h * 0.13, groundY - h * 0.3], [x - h * 0.1, groundY - h * 0.78],
          [x + h * 0.1, groundY - h * 0.78], [x + h * 0.13, groundY - h * 0.3]], coat);
  g.rect(x - h * 0.115, groundY - h * 0.52, h * 0.23, h * 0.045, shade(coat, -34)); // sash
  // arms
  g.line(x - h * 0.1, groundY - h * 0.74, x - h * 0.17, groundY - h * 0.42, coat, Math.max(3, h * g.w * 0.05));
  g.line(x + h * 0.1, groundY - h * 0.74, x + h * 0.16 * facing, groundY - h * 0.46, coat, Math.max(3, h * g.w * 0.05));
  g.circle(x - h * 0.17, groundY - h * 0.41, h * 0.032, skin);
  g.circle(x + h * 0.16 * facing, groundY - h * 0.45, h * 0.032, skin);
  if (bag) {
    const bx = x + h * 0.16 * facing;
    const by = groundY - h * 0.45;
    g.line(bx, by, bx, by + h * 0.07, '#5d3a1e', 2.5);
    g.roundRect(bx - h * 0.075, by + h * 0.07, h * 0.15, h * 0.17, 0.008, bag);
    g.alpha(0.35);
    g.rect(bx - h * 0.075, by + h * 0.07, h * 0.15, h * 0.04, '#ffffff');
    g.alpha(1);
  }
  // head + hair/hat
  g.circle(x, headY, headR, skin);
  g.c.beginPath();
  g.c.arc(g.X(x), g.Y(headY), g.R(headR), Math.PI * 0.95, Math.PI * 2.05);
  g.c.fillStyle = '#2e2138';
  g.c.fill();
  if (hat === 'cone') {
    g.poly([[x - headR * 2.1, headY - headR * 0.5], [x + headR * 2.1, headY - headR * 0.5], [x, headY - headR * 1.9]], '#d9b878');
    g.ellipse(x, headY - headR * 0.5, headR * 2.1, headR * 0.34, '#c9a15e');
  } else if (hat === 'cap') {
    g.c.beginPath();
    g.c.arc(g.X(x), g.Y(headY - headR * 0.18), g.R(headR * 1.08), Math.PI, 0);
    g.c.fillStyle = '#b8433a';
    g.c.fill();
    g.ellipse(x + headR * 0.9 * facing, headY - headR * 0.18, headR * 0.95, headR * 0.26, '#9c362e');
  } else if (hat === 'bun') {
    g.circle(x, headY - headR * 1.05, headR * 0.45, '#2e2138');
    g.line(x - headR * 0.5, headY - headR * 1.2, x + headR * 0.7, headY - headR * 0.95, '#d9a441', 3);
    g.circle(x + headR * 0.72, headY - headR * 0.94, headR * 0.16, '#e4572e');
  }
}

export function paintCat(g, x, groundY, s, fur, tailUp = true) {
  // sitting cat, side view
  g.ellipse(x, groundY - s * 0.42, s * 0.62, s * 0.46, fur);
  g.circle(x + s * 0.42, groundY - s * 0.98, s * 0.4, fur);
  g.poly([[x + s * 0.14, groundY - s * 1.24], [x + s * 0.3, groundY - s * 1.62], [x + s * 0.48, groundY - s * 1.28]], fur);
  g.poly([[x + s * 0.5, groundY - s * 1.3], [x + s * 0.74, groundY - s * 1.6], [x + s * 0.8, groundY - s * 1.18]], fur);
  g.poly([[x + s * 0.24, groundY - s * 1.3], [x + s * 0.32, groundY - s * 1.5], [x + s * 0.42, groundY - s * 1.3]], '#e8a0a8');
  // front legs
  g.rect(x + s * 0.34, groundY - s * 0.62, s * 0.16, s * 0.62, fur);
  g.rect(x + s * 0.56, groundY - s * 0.62, s * 0.16, s * 0.62, shade(fur, -18));
  g.ellipse(x + s * 0.46, groundY - s * 0.03, s * 0.2, s * 0.07, fur);
  g.ellipse(x + s * 0.68, groundY - s * 0.03, s * 0.2, s * 0.07, shade(fur, -18));
  // tail curling round
  g.c.beginPath();
  if (tailUp) {
    g.c.moveTo(g.X(x - s * 0.55), g.Y(groundY - s * 0.3));
    g.c.quadraticCurveTo(g.X(x - s * 1.15), g.Y(groundY - s * 0.9), g.X(x - s * 0.95), g.Y(groundY - s * 1.55));
  } else {
    g.c.moveTo(g.X(x - s * 0.55), g.Y(groundY - s * 0.25));
    g.c.quadraticCurveTo(g.X(x - s * 1.2), g.Y(groundY - s * 0.05), g.X(x - s * 0.2), g.Y(groundY - s * 0.02));
  }
  g.c.strokeStyle = fur;
  g.c.lineWidth = Math.max(3, s * g.w * 0.24);
  g.c.lineCap = 'round';
  g.c.stroke();
  // eye + whiskers
  g.circle(x + s * 0.58, groundY - s * 1.02, s * 0.07, '#20301e');
  g.alpha(0.7);
  g.line(x + s * 0.72, groundY - s * 0.88, x + s * 1.05, groundY - s * 0.94, '#f3e9d2', 1.6);
  g.line(x + s * 0.72, groundY - s * 0.84, x + s * 1.02, groundY - s * 0.78, '#f3e9d2', 1.6);
  g.alpha(1);
}

export function paintBird(g, x, y, s, body = '#3a4668', belly = '#d9d4e8') {
  g.ellipse(x, y, s, s * 0.78, body, -0.25);
  g.ellipse(x + s * 0.24, y + s * 0.3, s * 0.6, s * 0.42, belly, -0.25);
  g.circle(x + s * 0.78, y - s * 0.52, s * 0.52, body);
  g.poly([[x + s * 1.2, y - s * 0.6], [x + s * 1.62, y - s * 0.44], [x + s * 1.18, y - s * 0.34]], '#e8a33d');
  g.circle(x + s * 0.9, y - s * 0.6, s * 0.1, '#14101f');
  g.poly([[x - s * 0.8, y + s * 0.1], [x - s * 1.7, y + s * 0.75], [x - s * 0.55, y + s * 0.62]], shade(body, -22));
  g.line(x, y + s * 0.72, x, y + s * 1.05, '#8a6a34', 2);
  g.line(x + s * 0.3, y + s * 0.7, x + s * 0.3, y + s * 1.05, '#8a6a34', 2);
}

// ---------- ground, trees, fireworks ----------

export function paintGround(g, topY, base, stone, seed, puddleAt = null) {
  g.vGrad(0, topY, 1, 1 - topY, [[0, shade(base, 16)], [1, shade(base, -26)]]);
  const rng = makeRng(seed);
  // cobblestone rows, wider toward the viewer
  for (let row = 0; row < 5; row++) {
    const y = topY + 0.03 + row * ((1 - topY - 0.04) / 5);
    const rh = (1 - topY) / 5.4;
    const cols = 9 - Math.floor(row / 2);
    for (let i = 0; i < cols; i++) {
      const w = 1 / cols;
      const x = i * w + (row % 2 ? w / 2 : 0) - w / 2;
      g.alpha(0.16 + rng() * 0.14);
      g.ellipse(x + w / 2, y + rh / 2, w * 0.44, rh * 0.36, stone);
    }
  }
  g.alpha(1);
  if (puddleAt) {
    const [px, py, pw] = puddleAt;
    g.ellipse(px, py, pw, pw * 0.24, 'rgba(140,170,230,0.34)');
    g.alpha(0.5);
    g.ellipse(px - pw * 0.3, py - pw * 0.05, pw * 0.4, pw * 0.07, 'rgba(255,205,130,0.55)');
    g.ellipse(px + pw * 0.34, py + pw * 0.06, pw * 0.3, pw * 0.055, 'rgba(255,160,110,0.5)');
    g.alpha(1);
  }
}

export function paintTree(g, x, groundY, h, leaf, blossom = null, seed = 3) {
  g.poly([[x - 0.016, groundY], [x - 0.008, groundY - h * 0.55], [x + 0.008, groundY - h * 0.55], [x + 0.02, groundY]], '#4a3220');
  g.line(x, groundY - h * 0.5, x - h * 0.3, groundY - h * 0.78, '#4a3220', Math.max(3, h * g.w * 0.045));
  g.line(x, groundY - h * 0.55, x + h * 0.32, groundY - h * 0.82, '#4a3220', Math.max(3, h * g.w * 0.045));
  const rng = makeRng(seed);
  const blobs = [[0, 0.92, 0.42], [-0.34, 0.8, 0.32], [0.36, 0.84, 0.34], [-0.14, 1.04, 0.3], [0.18, 1.06, 0.28]];
  for (const [dx, dy, r] of blobs) {
    g.circle(x + dx * h, groundY - dy * h, r * h, leaf);
  }
  g.alpha(0.35);
  for (const [dx, dy, r] of blobs) g.circle(x + dx * h - r * h * 0.3, groundY - dy * h - r * h * 0.3, r * h * 0.55, shade(leaf, 42));
  g.alpha(1);
  if (blossom) {
    for (let i = 0; i < 46; i++) {
      const [dx, dy, r] = blobs[Math.floor(rng() * blobs.length)];
      const a = rng() * Math.PI * 2;
      const d = rng() * r * h;
      g.circle(x + dx * h + Math.cos(a) * d, groundY - dy * h + Math.sin(a) * d * 0.9, 0.006 + rng() * 0.005, blossom);
    }
  }
}

export function paintFirework(g, x, y, r, color, seed = 5, rays = 26) {
  const rng = makeRng(seed);
  g.glow(x, y, r * 1.15, 'rgba(255,220,170,0.35)', 0.4);
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + rng() * 0.12;
    const len = r * rngRange(rng, 0.72, 1);
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len * 0.905;
    g.alpha(0.85);
    g.line(x + Math.cos(a) * r * 0.18, y + Math.sin(a) * r * 0.16, x2, y2, color, 2.4);
    g.circle(x2, y2, 0.005, '#fff6e0');
  }
  g.alpha(1);
  g.circle(x, y, 0.008, '#fff6e0');
}

export function paintUmbrella(g, x, y, r, colorA, colorB) {
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    g.c.beginPath();
    g.c.moveTo(g.X(x), g.Y(y));
    g.c.arc(g.X(x), g.Y(y), g.R(r), a0, a1);
    g.c.closePath();
    g.c.fillStyle = i % 2 ? colorA : colorB;
    g.c.fill();
  }
  g.line(x, y, x, y + r * 1.7, '#5d3a1e', 3.5);
  g.circle(x, y - r - 0.008, 0.009, '#d9a441');
}

// Lighten (positive) or darken (negative) a #rrggbb colour by an amount per channel.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const gg = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt));
  return `rgb(${r},${gg},${b})`;
}

// A hanging sign strip with glyphs and tassels across a stall's counter front,
// so the big wooden counter reads as a dressed shopfront rather than a blank box.
export function paintCounterTrim(g, x, counterY, w, board, glyph) {
  const y = counterY + 0.035;
  g.roundRect(x + w * 0.18, y, w * 0.64, 0.062, 0.008, board);
  g.c.save();
  g.stroke('rgba(246,217,138,0.75)', 2);
  g.c.beginPath();
  g.c.roundRect(g.X(x + w * 0.18) + 3, g.Y(y) + 3, g.X(w * 0.64) - 6, g.Y(0.062) - 6, g.R(0.006));
  g.c.stroke();
  g.c.restore();
  const rng = makeRng(Math.floor(x * 7777));
  for (let i = 0; i < 4; i++) {
    paintGlyph(g, x + w * (0.3 + i * 0.135), y + 0.031, 0.04, glyph, rng);
  }
  // tassels along the counter edge
  for (let i = 0; i < 7; i++) {
    const tx = x + w * (0.08 + i * 0.14);
    g.line(tx, counterY + 0.012, tx, counterY + 0.038, '#d9a441', 2.5);
    g.poly([[tx - 0.009, counterY + 0.038], [tx + 0.009, counterY + 0.038], [tx, counterY + 0.062]], '#c33d2e');
  }
}

// A tied sack of goods for the foreground.
export function paintSack(g, x, groundY, w, h, cloth) {
  g.c.beginPath();
  g.c.moveTo(g.X(x + w * 0.3), g.Y(groundY - h));
  g.c.quadraticCurveTo(g.X(x - w * 0.08), g.Y(groundY - h * 0.45), g.X(x + w * 0.08), g.Y(groundY));
  g.c.lineTo(g.X(x + w * 0.92), g.Y(groundY));
  g.c.quadraticCurveTo(g.X(x + w * 1.08), g.Y(groundY - h * 0.45), g.X(x + w * 0.7), g.Y(groundY - h));
  g.c.closePath();
  g.c.fillStyle = cloth;
  g.c.fill();
  g.ellipse(x + w / 2, groundY - h, w * 0.2, 0.012, shade(cloth, 26));
  g.rect(x + w * 0.32, groundY - h - 0.012, w * 0.36, 0.016, '#8a5a2b');
  g.alpha(0.3);
  g.ellipse(x + w * 0.34, groundY - h * 0.5, w * 0.14, h * 0.3, '#ffffff');
  g.alpha(1);
}

// Warm lamplit backdrop inside a stall, behind the goods: vertical curtain stripes
// with a soft glow, so hanging lanterns and produce sit in a lit interior.
export function paintStallInterior(g, x, y, w, h, curtain, glowColor = 'rgba(255,190,100,0.35)') {
  g.rect(x, y, w, h, curtain);
  g.alpha(0.22);
  for (let i = 0; i < 9; i++) {
    if (i % 2 === 0) g.rect(x + (w / 9) * i, y, w / 18, h, '#000000');
  }
  g.alpha(1);
  g.glow(x + w / 2, y + h * 0.42, w * 0.52, glowColor, 0.5);
}
