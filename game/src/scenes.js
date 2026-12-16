// The eight night-market scenes of Lantern Row. Each scene is painted twice from the same code:
// once plain (the original) and once with a set of twelve difference ids switched on (the twin).
// A difference is a real, localised change worked into the painting — a lantern gone dark, a cat
// that slipped away, a sign re-lettered — and its hit circle is declared beside the painter so
// the marker rings land exactly on the change. Scenes grow denser and the clock tighter as the
// market night deepens: 8 scenes, 12 differences each, 96 in all.

import {
  G, shade, paintSky, paintMoon, paintRooftops, paintFacade, paintSignBoard, paintGlyph, paintAwning,
  paintLantern, paintStringLights, paintBunting, paintStall, paintCrate, paintBarrel, paintJar,
  paintBottle, paintFruitPile, paintFlowerBucket, paintBloom, paintFabricBolt, paintBookStack,
  paintScroll, paintSteamerStack, paintKite, paintPinwheel, paintTeapot, paintCup, paintPerson,
  paintCat, paintBird, paintGround, paintTree, paintFirework, paintUmbrella,
  paintCounterTrim, paintSack, paintStallInterior,
} from './paint.js';

// Shared street backdrop: sky, moon, rooftops, two facades and the cobbled ground.
// Scenes pass their own palette and geometry so no two corners of the market look alike.
function backdrop(g, o) {
  paintSky(g, o.sky[0], o.sky[1], o.sky[2], o.seed, o.stars ?? 90);
  if (o.moon) paintMoon(g, o.moon.x, o.moon.y, o.moon.r, o.moon.phase ?? 1);
  paintRooftops(g, o.seed + 1, o.roof, '#ffd98a', o.roofBase ?? 0.52);
  paintFacade(g, o.left.x, o.left.y, o.left.w, o.left.h, o.left.wall, o.left.trim, o.seed + 2);
  paintFacade(g, o.right.x, o.right.y, o.right.w, o.right.h, o.right.wall, o.right.trim, o.seed + 3);
  paintGround(g, o.groundY ?? 0.8, o.ground, '#8d94b8', o.seed + 4, o.puddle ?? null);
}

// A round window painted by hand so a scene can light or darken it as a difference.
function roundWindow(g, x, y, r, lit) {
  g.circle(x, y, r + 0.008, '#3a2c20');
  g.circle(x, y, r, lit ? '#ffd98a' : '#232040');
  if (lit) {
    g.alpha(0.5);
    g.circle(x - r * 0.3, y - r * 0.3, r * 0.45, '#fff3c4');
    g.alpha(1);
  }
  g.line(x - r, y, x + r, y, '#3a2c20', 3);
  g.line(x, y - r, x, y + r, '#3a2c20', 3);
}

// ---------------------------------------------------------------- scene 1
function sceneLanternCorner() {
  const diffs = [
    { id: 'moon', x: 0.845, y: 0.125, r: 0.058, what: 'The moon has a bite taken out of it' },
    { id: 'lantern-teal', x: 0.185, y: 0.475, r: 0.05, what: 'A red lantern turned teal' },
    { id: 'lantern-dark', x: 0.381, y: 0.56, r: 0.05, what: 'A lantern went dark' },
    { id: 'bulb', x: 0.574, y: 0.228, r: 0.042, what: 'A string-light bulb is missing' },
    { id: 'awning', x: 0.85, y: 0.44, r: 0.062, what: 'The shop awning changed its stripes' },
    { id: 'sign', x: 0.065, y: 0.425, r: 0.055, what: 'The hanging sign was re-lettered' },
    { id: 'cat', x: 0.105, y: 0.74, r: 0.055, what: 'The cat on the crate slipped away' },
    { id: 'jar', x: 0.892, y: 0.885, r: 0.052, what: 'The big jar changed colour' },
    { id: 'bag', x: 0.665, y: 0.87, r: 0.05, what: "The shopper's bag changed colour" },
    { id: 'window', x: 0.845, y: 0.345, r: 0.05, what: 'The round window went dark' },
    { id: 'flag', x: 0.324, y: 0.31, r: 0.045, what: 'A bunting flag is missing' },
    { id: 'bottle', x: 0.333, y: 0.548, r: 0.045, what: 'An extra bottle appeared on the counter' },
  ];
  return {
    id: 'lantern-corner',
    name: "Lantern Seller's Corner",
    tagline: 'Old Chen hangs his best lanterns first.',
    seconds: 200,
    diffs,
    paint(g, changed) {
      const ch = (id) => changed.has(id);
      backdrop(g, {
        seed: 1101, sky: ['#141736', '#232a5e', '#4a3a6e'], roof: '#1d2044', ground: '#3d3a5e',
        moon: { x: 0.845, y: 0.125, r: 0.042, phase: ch('moon') ? 0.45 : 1 },
        left: { x: -0.02, y: 0.3, w: 0.27, h: 0.5, wall: '#4a2f4e', trim: '#2e1d33' },
        right: { x: 0.74, y: 0.27, w: 0.28, h: 0.53, wall: '#274b52', trim: '#173038' },
        puddle: [0.52, 0.93, 0.13],
      });
      roundWindow(g, 0.845, 0.345, 0.034, !ch('window'));
      paintSignBoard(g, 0.038, 0.33, 0.055, 0.19, '#7a2e22', '#f6d98a', 3, ch('sign'));
      paintSignBoard(g, 0.912, 0.36, 0.05, 0.16, '#1f4a44', '#ffe9b0', 3);
      // overhead strings: bulbs across the top, bunting below them
      paintStringLights(g, 0.02, 0.14, 0.98, 0.1, 0.085, 13,
        ['#ffd98a', '#ff9d6b', '#ffe9b0', '#ffb3a0'], 1201, ch('bulb') ? 7 : -1);
      paintBunting(g, 0.04, 0.24, 0.62, 0.2, 0.07, 9,
        ['#c33d2e', '#e8a33d', '#2e7d74', '#7a4a8e', '#e4572e'], ch('flag') ? 4 : -1);
      // right-hand shop awning
      paintAwning(g, 0.72, 0.415, 0.27, 0.055,
        ch('awning') ? '#2e7d74' : '#b8433a', ch('awning') ? '#f1e4c3' : '#f1e4c3', 7);
      // the lantern stall, centre-left; the vendor stands behind the counter
      paintStallInterior(g, 0.145, 0.4, 0.39, 0.2, '#5e2a24');
      paintPerson(g, 0.375, 0.665, 0.27, '#31556e', '#e8b48c', 'cap');
      const counterY = paintStall(g, 0.13, 0.36, 0.42, 0.44, '#5d3a1e', '#6e3b2a');
      paintCounterTrim(g, 0.13, counterY, 0.42, '#8e2f26', '#f6d98a');
      paintAwning(g, 0.115, 0.345, 0.45, 0.05, '#8e2f26', '#e8c98a', 8);
      // two rows of lanterns for sale hanging under the stall roof
      const rowA = ['#e4572e', '#e8a33d', '#c33d2e', '#e88ca0', '#e4572e'];
      rowA.forEach((color, i) => {
        const x = 0.185 + i * 0.088;
        const body = i === 0 && ch('lantern-teal') ? '#2e9d94' : color;
        paintLantern(g, x, 0.475, 0.034, body);
      });
      const rowB = ['#f2b04a', '#d94f3d', '#e88ca0', '#e8a33d', '#c33d2e'];
      rowB.forEach((color, i) => {
        const x = 0.205 + i * 0.088;
        paintLantern(g, x, 0.56, 0.03, color, 'rgba(90,20,10,0.45)', !(i === 2 && ch('lantern-dark')));
      });
      // bottles and jars on the counter
      paintBottle(g, 0.17, counterY - 0.085, 0.032, 0.085, '#2e7d74');
      paintBottle(g, 0.212, counterY - 0.078, 0.03, 0.078, '#b8433a');
      if (ch('bottle')) paintBottle(g, 0.318, counterY - 0.082, 0.031, 0.082, '#7a4a8e');
      paintJar(g, 0.44, counterY - 0.075, 0.055, 0.075, '#31556e');
      paintJar(g, 0.498, counterY - 0.062, 0.046, 0.062, '#8e2f26');
      // foreground: crates with the cat, barrels and the big jar
      paintCrate(g, 0.045, 0.86, 0.13, 0.11);
      paintCrate(g, 0.06, 0.775, 0.105, 0.09);
      if (!ch('cat')) paintCat(g, 0.105, 0.775, 0.045, '#e08a3c');
      paintBarrel(g, 0.7, 0.855, 0.085, 0.125);
      paintJar(g, 0.855, 0.8, 0.075, 0.17, ch('jar') ? '#2e7d74' : '#8e2f26');
      paintJar(g, 0.925, 0.845, 0.055, 0.125, '#31556e');
      // shoppers
      paintPerson(g, 0.615, 0.965, 0.315, '#7a4a8e', '#e8b48c', 'bun', ch('bag') ? '#2e9d94' : '#e8a33d');
      paintPerson(g, 0.775, 0.95, 0.3, '#2e5e4e', '#c98a5e', 'cone', null, -1);
      paintSack(g, 0.565, 0.975, 0.07, 0.1, '#8a6a4a');
      paintLantern(g, 0.955, 0.58, 0.04, '#e4572e');
      paintLantern(g, 0.045, 0.62, 0.036, '#f2b04a');
    },
  };
}

// ---------------------------------------------------------------- scene 2
function sceneFruitArcade() {
  const diffs = [
    { id: 'orange-top', x: 0.21, y: 0.55, r: 0.048, what: 'The top orange is missing from the pyramid' },
    { id: 'melon', x: 0.38, y: 0.596, r: 0.052, what: 'A striped melon lost its stripes' },
    { id: 'blooms', x: 0.79, y: 0.545, r: 0.055, what: 'A flower bucket lost two blooms' },
    { id: 'umbrella', x: 0.68, y: 0.4, r: 0.06, what: 'The parasol changed its colours' },
    { id: 'bird', x: 0.545, y: 0.315, r: 0.045, what: 'The bird on the pole flew off' },
    { id: 'sign', x: 0.935, y: 0.445, r: 0.052, what: 'The hanging sign was re-lettered' },
    { id: 'awning', x: 0.24, y: 0.4, r: 0.06, what: 'The fruit-stall awning changed colour' },
    { id: 'apples', x: 0.095, y: 0.855, r: 0.052, what: 'The crate of apples turned to plums' },
    { id: 'hat', x: 0.585, y: 0.66, r: 0.05, what: "The shopper's cap vanished" },
    { id: 'lantern', x: 0.475, y: 0.5, r: 0.048, what: 'A lantern went dark' },
    { id: 'window', x: 0.115, y: 0.35, r: 0.05, what: 'The round window lit up' },
    { id: 'bulb', x: 0.321, y: 0.237, r: 0.042, what: 'A string-light bulb is missing' },
  ];
  return {
    id: 'fruit-arcade',
    name: 'Fruit & Flower Arcade',
    tagline: 'Pyramids of oranges, buckets of peonies.',
    seconds: 192,
    diffs,
    paint(g, changed) {
      const ch = (id) => changed.has(id);
      backdrop(g, {
        seed: 2202, sky: ['#0f2a3a', '#1c4a56', '#3d6e5e'], roof: '#16303e', ground: '#37475a',
        moon: { x: 0.13, y: 0.11, r: 0.036 },
        left: { x: -0.02, y: 0.28, w: 0.26, h: 0.52, wall: '#5e4632', trim: '#3d2c1e' },
        right: { x: 0.76, y: 0.3, w: 0.26, h: 0.5, wall: '#4e3a5e', trim: '#322442' },
        puddle: [0.45, 0.945, 0.11],
      });
      roundWindow(g, 0.115, 0.35, 0.032, ch('window'));
      paintSignBoard(g, 0.908, 0.36, 0.054, 0.17, '#2e5e4e', '#ffe9b0', 3, ch('sign'));
      paintStringLights(g, 0.0, 0.12, 1.0, 0.16, 0.09, 14,
        ['#ffe9b0', '#ffb3a0', '#a8e0c8', '#ffd98a'], 2302, ch('bulb') ? 4 : -1);
      paintBunting(g, 0.45, 0.22, 0.98, 0.26, 0.06, 8,
        ['#e88ca0', '#f2b04a', '#2e9d94', '#e4572e']);
      // fruit stall, left; vendor behind the counter
      paintStallInterior(g, 0.075, 0.44, 0.41, 0.19, '#4e3423');
      paintPerson(g, 0.3, 0.64, 0.25, '#8e2f26', '#c98a5e', 'cone');
      const counterY = paintStall(g, 0.06, 0.42, 0.44, 0.4, '#5d3a1e', '#7a4a2a');
      paintCounterTrim(g, 0.06, counterY, 0.44, '#2e5e4e', '#ffe9b0');
      paintAwning(g, 0.045, 0.375, 0.47, 0.052,
        ch('awning') ? '#2e7d74' : '#c96a2e', '#f1e4c3', 8);
      paintFruitPile(g, 0.21, counterY - 0.01, 0.026, ['#f08a24', '#f49c2e', '#e87c1e'], 3, ch('orange-top'));
      paintFruitPile(g, 0.115, counterY - 0.01, 0.023, ['#c33d2e', '#d94f3d', '#b8433a'], 3);
      // melons in a row, one striped
      for (let i = 0; i < 3; i++) {
        const mx = 0.325 + i * 0.055;
        const striped = !(i === 1 && ch('melon'));
        g.ellipse(mx, counterY - 0.032, 0.027, 0.03, '#4e7d3a');
        if (striped) {
          g.alpha(0.55);
          for (let s = -1; s <= 1; s++) {
            g.c.beginPath();
            g.c.ellipse(g.X(mx), g.Y(counterY - 0.032), Math.abs(g.R(0.027 * s * 0.55)) + 1, g.R(0.03), 0, 0, Math.PI * 2);
            g.c.strokeStyle = '#2e5226';
            g.c.lineWidth = 3;
            g.c.stroke();
          }
          g.alpha(1);
        }
        g.line(mx, counterY - 0.062, mx + 0.006, counterY - 0.078, '#3f6b34', 3);
      }
      paintFruitPile(g, 0.455, counterY - 0.01, 0.022, ['#f2d24a', '#e8c93d', '#f6dc6a'], 2);
      // flower stall, right, under a parasol; vendor behind the counter
      paintPerson(g, 0.72, 0.71, 0.24, '#31556e', '#e8b48c', 'bun');
      paintUmbrella(g, 0.68, 0.415, 0.13, ch('umbrella') ? '#2e7d74' : '#b8433a', '#f1e4c3');
      const fCounterY = paintStall(g, 0.58, 0.5, 0.36, 0.34, '#5d3a1e', '#4e5e3a');
      paintCounterTrim(g, 0.58, fCounterY, 0.36, '#7a2e4e', '#ffe9b0');
      paintFlowerBucket(g, 0.615, fCounterY - 0.1, 0.075, 0.1, '#31556e', ['#e88ca0', '#f2b04a', '#e4572e'], 41);
      paintFlowerBucket(g, 0.755, fCounterY - 0.1, 0.075, 0.1, '#8e2f26',
        ['#b48ae0', '#e88ca0', '#f6dc6a'], 42, ch('blooms') ? 5 : 7);
      paintFlowerBucket(g, 0.855, fCounterY - 0.085, 0.065, 0.085, '#2e5e4e', ['#f2b04a', '#e4572e', '#ffe9b0'], 43);
      // pole with the bird, lantern beside it
      g.line(0.545, 0.34, 0.545, 0.82, '#4a3220', 5);
      if (!ch('bird')) paintBird(g, 0.545, 0.315, 0.026);
      paintLantern(g, 0.475, 0.5, 0.034, '#f2b04a', 'rgba(90,20,10,0.45)', !ch('lantern'));
      paintLantern(g, 0.955, 0.62, 0.036, '#e88ca0');
      // foreground crates and shoppers
      paintCrate(g, 0.03, 0.855, 0.13, 0.115);
      const crateFruit = ch('apples') ? ['#7a4a8e', '#8e5aa8', '#6a3f7d'] : ['#c33d2e', '#d94f3d', '#b8433a'];
      for (let i = 0; i < 4; i++) {
        g.circle(0.055 + i * 0.03, 0.852, 0.017, crateFruit[i % 3]);
        g.ellipse(0.06 + i * 0.03, 0.836, 0.008, 0.004, '#4e7d3a', -0.5);
      }
      paintCrate(g, 0.17, 0.885, 0.11, 0.09);
      for (let i = 0; i < 3; i++) g.circle(0.195 + i * 0.032, 0.882, 0.018, '#f08a24');
      paintBarrel(g, 0.885, 0.86, 0.08, 0.12);
      paintPerson(g, 0.575, 0.965, 0.32, '#b86a2e', '#e8b48c', ch('hat') ? null : 'cap', '#2e7d74');
      paintPerson(g, 0.42, 0.95, 0.3, '#4e3a5e', '#c98a5e', null, '#e8a33d', -1);
      paintCat(g, 0.665, 0.975, 0.042, '#3a3f52');
    },
  };
}

// ---------------------------------------------------------------- scene 3
function sceneTeaHouse() {
  const diffs = [
    { id: 'teapot', x: 0.3, y: 0.8, r: 0.052, what: 'The teapot changed colour' },
    { id: 'cup', x: 0.425, y: 0.828, r: 0.042, what: 'A teacup is missing from the table' },
    { id: 'menu', x: 0.566, y: 0.47, r: 0.055, what: 'The menu board was re-lettered' },
    { id: 'lantern', x: 0.155, y: 0.42, r: 0.05, what: 'A doorway lantern turned pink' },
    { id: 'plant', x: 0.85, y: 0.64, r: 0.06, what: 'The potted plant lost its blossoms' },
    { id: 'cat-tail', x: 0.66, y: 0.82, r: 0.055, what: "The cat's tail drooped" },
    { id: 'curtain', x: 0.42, y: 0.43, r: 0.058, what: 'The window curtain changed colour' },
    { id: 'sign', x: 0.065, y: 0.41, r: 0.052, what: 'The hanging sign was re-lettered' },
    { id: 'stool', x: 0.5, y: 0.885, r: 0.048, what: 'A stool is missing' },
    { id: 'umbrella', x: 0.79, y: 0.47, r: 0.058, what: 'The parasol changed its colours' },
    { id: 'bird', x: 0.24, y: 0.245, r: 0.045, what: 'The bird on the eave flew off' },
    { id: 'moon', x: 0.885, y: 0.115, r: 0.055, what: 'The moon has a bite taken out of it' },
  ];
  return {
    id: 'tea-house',
    name: 'Tea House Steps',
    tagline: 'Steam, porcelain, and a cat who owns the steps.',
    seconds: 186,
    diffs,
    paint(g, changed) {
      const ch = (id) => changed.has(id);
      backdrop(g, {
        seed: 3303, sky: ['#1c1436', '#33255c', '#5e3a5e'], roof: '#241a42', ground: '#423a5e',
        moon: { x: 0.885, y: 0.115, r: 0.04, phase: ch('moon') ? 0.5 : 1 },
        left: { x: -0.02, y: 0.3, w: 0.24, h: 0.5, wall: '#3d4a5e', trim: '#26303f' },
        right: { x: 0.8, y: 0.32, w: 0.22, h: 0.48, wall: '#5e3a44', trim: '#3f2630' },
        puddle: [0.62, 0.95, 0.1],
      });
      paintSignBoard(g, 0.04, 0.32, 0.052, 0.17, '#31556e', '#ffe9b0', 3, ch('sign'));
      paintStringLights(g, 0.0, 0.16, 1.0, 0.12, 0.08, 13,
        ['#ffd98a', '#ffb3a0', '#ffe9b0'], 3403);
      // the tea house front, centre
      g.rect(0.24, 0.3, 0.46, 0.5, '#6e4a34');
      // timber siding lines and a warm wash of lamplight on the wall
      g.alpha(0.22);
      for (let i = 0; i < 9; i++) g.line(0.24, 0.36 + i * 0.05, 0.7, 0.36 + i * 0.05, '#2e1d12', 2.5);
      g.alpha(1);
      g.glow(0.47, 0.52, 0.34, 'rgba(255,190,100,0.30)', 0.45);
      g.poly([[0.215, 0.315], [0.47, 0.225], [0.725, 0.315], [0.7, 0.335], [0.24, 0.335]], '#33241e');
      g.rect(0.24, 0.335, 0.46, 0.018, '#4a3220');
      // a horizontal sign over the door and two small windows flanking it
      g.roundRect(0.52, 0.36, 0.15, 0.042, 0.008, '#31556e');
      g.c.save();
      g.stroke('rgba(246,217,138,0.75)', 2);
      g.c.beginPath();
      g.c.roundRect(g.X(0.52) + 3, g.Y(0.36) + 3, g.X(0.15) - 6, g.Y(0.042) - 6, g.R(0.006));
      g.c.stroke();
      g.c.restore();
      {
        let s = 9182;
        const rng = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
        for (let i = 0; i < 4; i++) paintGlyph(g, 0.542 + i * 0.036, 0.381, 0.03, '#f6d98a', rng);
      }
      for (const wx of [0.272, 0.628]) {
        g.rect(wx - 0.004, 0.556, 0.056, 0.076, '#3a2c20');
        g.rect(wx, 0.56, 0.048, 0.068, '#ffd98a');
        g.line(wx + 0.024, 0.56, wx + 0.024, 0.628, '#3a2c20', 2.5);
        g.line(wx, 0.594, wx + 0.048, 0.594, '#3a2c20', 2.5);
      }
      // climbing vine up the left corner
      g.c.beginPath();
      g.c.moveTo(g.X(0.252), g.Y(0.8));
      g.c.bezierCurveTo(g.X(0.228), g.Y(0.62), g.X(0.272), g.Y(0.5), g.X(0.248), g.Y(0.36));
      g.c.strokeStyle = '#2e5e3a';
      g.c.lineWidth = 4;
      g.c.stroke();
      for (let i = 0; i < 14; i++) {
        const vy = 0.78 - i * 0.03;
        const vx = 0.25 + Math.sin(i * 1.9) * 0.016;
        g.ellipse(vx, vy, 0.014, 0.009, i % 3 ? '#3f7d4a' : '#5e9d5a', i * 0.7);
        if (i % 4 === 1) g.circle(vx + 0.012, vy - 0.008, 0.007, '#e88ca0');
      }
      if (!ch('bird')) paintBird(g, 0.24, 0.245, 0.024, '#2e3550', '#c9c2de');
      // big window with curtain
      g.rect(0.345, 0.345, 0.15, 0.17, '#3a2c20');
      g.rect(0.352, 0.352, 0.136, 0.156, '#ffd98a');
      g.alpha(0.45);
      g.rect(0.352, 0.352, 0.136, 0.05, '#fff3c4');
      g.alpha(1);
      const curtain = ch('curtain') ? '#2e7d74' : '#b8433a';
      g.poly([[0.352, 0.352], [0.4, 0.352], [0.385, 0.508], [0.352, 0.508]], curtain);
      g.poly([[0.488, 0.352], [0.44, 0.352], [0.455, 0.508], [0.488, 0.508]], curtain);
      g.line(0.42, 0.352, 0.42, 0.508, '#3a2c20', 3);
      // door with lanterns either side
      g.rect(0.545, 0.42, 0.1, 0.38, '#4a2f22');
      g.rect(0.555, 0.435, 0.08, 0.16, '#ffd98a');
      g.line(0.595, 0.435, 0.595, 0.595, '#4a2f22', 3);
      g.circle(0.63, 0.63, 0.009, '#d9a441');
      paintLantern(g, 0.155, 0.42, 0.036, ch('lantern') ? '#e88ca0' : '#e4572e');
      paintLantern(g, 0.715, 0.42, 0.036, '#e4572e');
      // menu board on an easel
      paintSignBoard(g, 0.545, 0.405, 0.042, 0.13, '#f1e4c3', '#4a3a2a', 4, ch('menu'));
      // steps up to the door
      g.rect(0.52, 0.8, 0.17, 0.025, '#5a4a6e');
      g.rect(0.5, 0.825, 0.21, 0.025, '#4e4062');
      g.rect(0.48, 0.85, 0.25, 0.025, '#443856');
      paintCat(g, 0.69, 0.85, 0.044, '#8a8fa8', !ch('cat-tail'));
      // parasol table, right
      paintUmbrella(g, 0.79, 0.48, 0.115, ch('umbrella') ? '#7a4a8e' : '#2e7d74', '#f1e4c3');
      // foreground tea table with teapot and cups
      g.ellipse(0.32, 0.845, 0.13, 0.028, '#7d5230');
      g.ellipse(0.32, 0.838, 0.13, 0.028, '#9a6a38');
      g.rect(0.312, 0.845, 0.016, 0.1, '#5d3a1e');
      g.ellipse(0.32, 0.95, 0.055, 0.013, '#5d3a1e');
      paintTeapot(g, 0.3, 0.8, 0.038, ch('teapot') ? '#2e7d74' : '#b8433a');
      paintCup(g, 0.385, 0.822, 0.02, '#f1e4c3');
      if (!ch('cup')) paintCup(g, 0.425, 0.83, 0.018, '#31556e');
      paintCup(g, 0.225, 0.828, 0.018, '#e88ca0');
      // stools around the table
      const stool = (x, y) => {
        g.ellipse(x, y, 0.032, 0.011, '#8a5a2b');
        g.line(x - 0.02, y + 0.008, x - 0.026, y + 0.055, '#5d3a1e', 4);
        g.line(x + 0.02, y + 0.008, x + 0.026, y + 0.055, '#5d3a1e', 4);
      };
      stool(0.185, 0.895);
      if (!ch('stool')) stool(0.5, 0.885);
      stool(0.445, 0.925);
      // potted blossom plant, right
      g.poly([[0.815, 0.79], [0.885, 0.79], [0.868, 0.875], [0.832, 0.875]], '#8e2f26');
      g.ellipse(0.85, 0.79, 0.035, 0.01, '#a83a2c');
      paintTree(g, 0.85, 0.795, 0.21, '#2e5e4e', ch('plant') ? null : '#e88ca0', 77);
      // people: a server with a tray, a guest arriving
      paintPerson(g, 0.135, 0.96, 0.31, '#31556e', '#e8b48c', 'bun');
      g.ellipse(0.19, 0.812, 0.04, 0.01, '#c9a15e');
      paintCup(g, 0.182, 0.8, 0.014, '#f1e4c3');
      paintCup(g, 0.203, 0.802, 0.013, '#b8433a');
      paintPerson(g, 0.925, 0.955, 0.305, '#5e3a6e', '#c98a5e', 'cone', '#e4572e', -1);
      paintJar(g, 0.045, 0.855, 0.06, 0.115, '#31556e');
      paintLantern(g, 0.955, 0.6, 0.034, '#f2b04a');
    },
  };
}

// ---------------------------------------------------------------- scene 4
function sceneSilkRow() {
  const diffs = [
    { id: 'bolt-pattern', x: 0.18, y: 0.54, r: 0.052, what: 'A silk bolt changed its pattern' },
    { id: 'bolt-color', x: 0.428, y: 0.54, r: 0.052, what: 'A silk bolt changed colour' },
    { id: 'drape', x: 0.658, y: 0.47, r: 0.055, what: 'A hanging drape changed colour' },
    { id: 'spools', x: 0.378, y: 0.615, r: 0.045, what: 'A ribbon spool is missing' },
    { id: 'sash', x: 0.79, y: 0.68, r: 0.05, what: "The dress form's sash changed colour" },
    { id: 'flag', x: 0.757, y: 0.315, r: 0.045, what: 'A bunting flag is missing' },
    { id: 'sign', x: 0.06, y: 0.425, r: 0.052, what: 'The hanging sign was re-lettered' },
    { id: 'lantern', x: 0.535, y: 0.52, r: 0.048, what: 'A lantern went dark' },
    { id: 'window', x: 0.9, y: 0.36, r: 0.05, what: 'The round window went dark' },
    { id: 'bag', x: 0.165, y: 0.865, r: 0.05, what: "The shopper's bag changed colour" },
    { id: 'cat', x: 0.875, y: 0.9, r: 0.052, what: 'The cat among the bolts slipped away' },
    { id: 'bulb', x: 0.464, y: 0.252, r: 0.042, what: 'A string-light bulb is missing' },
  ];
  return {
    id: 'silk-row',
    name: 'Silk & Ribbon Row',
    tagline: 'Bolts of silk stacked like a sunset.',
    seconds: 180,
    diffs,
    paint(g, changed) {
      const ch = (id) => changed.has(id);
      backdrop(g, {
        seed: 4404, sky: ['#101a3e', '#1e2a5e', '#4a2f5e'], roof: '#1a2148', ground: '#3a3a5e',
        moon: { x: 0.5, y: 0.1, r: 0.034 },
        left: { x: -0.02, y: 0.29, w: 0.25, h: 0.51, wall: '#4e2f4e', trim: '#33203a' },
        right: { x: 0.77, y: 0.27, w: 0.25, h: 0.53, wall: '#2a4a5e', trim: '#1a303f' },
        puddle: [0.55, 0.945, 0.12],
      });
      roundWindow(g, 0.9, 0.36, 0.032, !ch('window'));
      paintSignBoard(g, 0.035, 0.34, 0.052, 0.17, '#7a2e4e', '#ffe9b0', 3, ch('sign'));
      paintStringLights(g, 0.0, 0.13, 1.0, 0.15, 0.085, 14,
        ['#ffb3d9', '#ffe9b0', '#a8d8e0', '#ffd98a'], 4504, ch('bulb') ? 6 : -1);
      paintBunting(g, 0.42, 0.22, 0.98, 0.24, 0.065, 9,
        ['#e88ca0', '#b48ae0', '#2e9d94', '#f2b04a', '#e4572e'], ch('flag') ? 5 : -1);
      // silk stall, left-centre: bolts standing in a rack, vendor behind the counter
      paintStallInterior(g, 0.135, 0.455, 0.41, 0.19, '#3d2438');
      paintPerson(g, 0.475, 0.66, 0.25, '#7a2e4e', '#e8b48c', 'bun');
      const counterY = paintStall(g, 0.12, 0.44, 0.44, 0.38, '#5d3a1e', '#5e2f4e');
      paintCounterTrim(g, 0.12, counterY, 0.44, '#31556e', '#ffe9b0');
      paintAwning(g, 0.105, 0.4, 0.47, 0.052, '#7a2e4e', '#f1e4c3', 8);
      const bolts = [
        ['#c33d5e', 'stripe'], ['#2e7d9d', 'wave'], ['#e8a33d', 'dot'],
        ['#7a4a8e', 'stripe'], ['#2e9d74', 'wave'], ['#e4572e', 'dot'],
      ];
      bolts.forEach(([color, pattern], i) => {
        const x = 0.155 + i * 0.062;
        let c = color;
        let p = pattern;
        if (i === 0 && ch('bolt-pattern')) p = 'dot';
        if (i === 4 && ch('bolt-color')) c = '#e88ca0';
        paintFabricBolt(g, x, counterY - 0.19, 0.05, 0.19, c, p);
      });
      // ribbon spools on the counter edge
      const spoolColors = ['#e4572e', '#f2b04a', '#2e9d94', '#b48ae0', '#e88ca0'];
      spoolColors.forEach((color, i) => {
        if (i === 3 && ch('spools')) return;
        const x = 0.245 + i * 0.04;
        g.rect(x, counterY - 0.045, 0.026, 0.045, color);
        g.ellipse(x + 0.013, counterY - 0.045, 0.015, 0.006, '#c9a15e');
        g.ellipse(x + 0.013, counterY, 0.015, 0.006, '#c9a15e');
        g.alpha(0.4);
        g.rect(x + 0.004, counterY - 0.04, 0.005, 0.035, '#ffffff');
        g.alpha(1);
      });
      // hanging drapes from a rail, right of the stall
      g.line(0.585, 0.36, 0.72, 0.36, '#4a3220', 4);
      const drapes = ['#2e9d94', '#e8a33d', '#b48ae0'];
      drapes.forEach((color, i) => {
        const x = 0.592 + i * 0.045;
        const c = i === 1 && ch('drape') ? '#e4572e' : color;
        g.c.beginPath();
        g.c.moveTo(g.X(x), g.Y(0.365));
        g.c.quadraticCurveTo(g.X(x + 0.01), g.Y(0.47), g.X(x + 0.004), g.Y(0.575));
        g.c.lineTo(g.X(x + 0.04), g.Y(0.575));
        g.c.quadraticCurveTo(g.X(x + 0.034), g.Y(0.47), g.X(x + 0.042), g.Y(0.365));
        g.c.closePath();
        g.c.fillStyle = c;
        g.c.fill();
        g.alpha(0.3);
        g.line(x + 0.014, 0.375, x + 0.016, 0.565, '#ffffff', 3);
        g.alpha(1);
      });
      paintLantern(g, 0.535, 0.52, 0.034, '#e88ca0', 'rgba(90,20,10,0.45)', !ch('lantern'));
      paintLantern(g, 0.95, 0.58, 0.036, '#f2b04a');
      // dress form with a sash, right
      g.line(0.79, 0.78, 0.79, 0.92, '#4a3220', 5);
      g.line(0.75, 0.92, 0.83, 0.92, '#4a3220', 5);
      g.c.beginPath();
      g.c.moveTo(g.X(0.79), g.Y(0.545));
      g.c.quadraticCurveTo(g.X(0.845), g.Y(0.58), g.X(0.828), g.Y(0.66));
      g.c.quadraticCurveTo(g.X(0.862), g.Y(0.74), g.X(0.85), g.Y(0.8));
      g.c.lineTo(g.X(0.73), g.Y(0.8));
      g.c.quadraticCurveTo(g.X(0.718), g.Y(0.74), g.X(0.752), g.Y(0.66));
      g.c.quadraticCurveTo(g.X(0.735), g.Y(0.58), g.X(0.79), g.Y(0.545));
      g.c.closePath();
      g.c.fillStyle = '#31556e';
      g.c.fill();
      g.alpha(0.35);
      for (let i = 0; i < 4; i++) g.circle(0.755 + (i % 2) * 0.06, 0.62 + Math.floor(i / 2) * 0.11, 0.009, '#a8d8e0');
      g.alpha(1);
      g.poly([[0.748, 0.645], [0.832, 0.685], [0.828, 0.715], [0.752, 0.675]], ch('sash') ? '#2e9d94' : '#e8a33d');
      g.circle(0.79, 0.535, 0.012, '#c9a15e');
      // foreground: shopper with bag, folded fabrics, cat
      paintPerson(g, 0.115, 0.965, 0.315, '#2e5e6e', '#c98a5e', null, ch('bag') ? '#b48ae0' : '#e4572e');
      paintCrate(g, 0.6, 0.875, 0.12, 0.095);
      paintFabricBolt(g, 0.615, 0.8, 0.042, 0.085, '#e88ca0', 'dot');
      paintFabricBolt(g, 0.662, 0.8, 0.042, 0.085, '#2e9d94', 'stripe');
      if (!ch('cat')) paintCat(g, 0.875, 0.945, 0.044, '#4a3a5e');
      paintBarrel(g, 0.27, 0.87, 0.078, 0.11);
      paintPerson(g, 0.42, 0.955, 0.3, '#6e3b2a', '#e8b48c', 'cap', null, -1);
    },
  };
}

// ---------------------------------------------------------------- scene 5
function sceneDumplingAlley() {
  const diffs = [
    { id: 'steamer', x: 0.3, y: 0.465, r: 0.055, what: 'The top steamer was opened — dumplings!' },
    { id: 'skewers', x: 0.664, y: 0.648, r: 0.05, what: 'A skewer is missing from the grill' },
    { id: 'cap', x: 0.45, y: 0.435, r: 0.048, what: "The cook's cap changed colour" },
    { id: 'menu', x: 0.075, y: 0.44, r: 0.052, what: 'The menu board was re-lettered' },
    { id: 'lantern', x: 0.82, y: 0.42, r: 0.05, what: 'A lantern turned green' },
    { id: 'veg', x: 0.13, y: 0.865, r: 0.052, what: 'The crate of greens became carrots' },
    { id: 'stool', x: 0.76, y: 0.89, r: 0.048, what: 'A stool is missing' },
    { id: 'cat', x: 0.925, y: 0.925, r: 0.05, what: 'The alley cat slipped away' },
    { id: 'sign', x: 0.931, y: 0.405, r: 0.052, what: 'The hanging sign was re-lettered' },
    { id: 'window', x: 0.13, y: 0.34, r: 0.05, what: 'The round window went dark' },
    { id: 'bulb', x: 0.679, y: 0.236, r: 0.042, what: 'A string-light bulb is missing' },
    { id: 'jar', x: 0.522, y: 0.612, r: 0.045, what: 'The sauce jar changed colour' },
  ];
  return {
    id: 'dumpling-alley',
    name: 'Dumpling Alley',
    tagline: 'Bamboo steamers stacked to the awning.',
    seconds: 174,
    diffs,
    paint(g, changed) {
      const ch = (id) => changed.has(id);
      backdrop(g, {
        seed: 5505, sky: ['#1a1230', '#3a2140', '#6e3a34'], roof: '#261a38', ground: '#463a4e',
        moon: { x: 0.16, y: 0.1, r: 0.034 },
        left: { x: -0.02, y: 0.27, w: 0.25, h: 0.53, wall: '#5e4034', trim: '#3f2a20' },
        right: { x: 0.78, y: 0.29, w: 0.24, h: 0.51, wall: '#3d4a44', trim: '#26322c' },
        puddle: [0.42, 0.95, 0.11],
      });
      roundWindow(g, 0.13, 0.34, 0.032, !ch('window'));
      paintSignBoard(g, 0.905, 0.32, 0.052, 0.17, '#8e2f26', '#ffe9b0', 3, ch('sign'));
      paintSignBoard(g, 0.05, 0.36, 0.05, 0.16, '#f1e4c3', '#6e3a2a', 4, ch('menu'));
      paintStringLights(g, 0.0, 0.15, 1.0, 0.13, 0.085, 14,
        ['#ffd98a', '#ff9d6b', '#ffe9b0', '#ffb3a0'], 5605, ch('bulb') ? 9 : -1);
      paintBunting(g, 0.08, 0.25, 0.55, 0.21, 0.06, 8,
        ['#e4572e', '#f2b04a', '#c33d2e', '#e8a33d']);
      // the dumpling cart, centre-left; the cook stands behind the counter
      paintStallInterior(g, 0.185, 0.475, 0.39, 0.18, '#4e2c20');
      paintPerson(g, 0.45, 0.665, 0.26, '#f1e4c3', '#c98a5e', null);
      g.c.beginPath();
      g.c.arc(g.X(0.45), g.Y(0.665 - 0.26 + 0.022), g.R(0.026), Math.PI, 0);
      g.c.fillStyle = ch('cap') ? '#2e7d74' : '#b8433a';
      g.c.fill();
      g.ellipse(0.45, 0.665 - 0.26 + 0.022, 0.03, 0.008, ch('cap') ? '#25665e' : '#9c362e');
      const counterY = paintStall(g, 0.17, 0.46, 0.42, 0.36, '#5d3a1e', '#7a3a2a');
      paintCounterTrim(g, 0.17, counterY, 0.42, '#31556e', '#ffe9b0');
      paintAwning(g, 0.155, 0.415, 0.45, 0.052, '#b8433a', '#f1e4c3', 8);
      paintSteamerStack(g, 0.3, counterY - 0.005, 0.13, 4, ch('steamer'));
      paintSteamerStack(g, 0.205, counterY - 0.005, 0.095, 3, false);
      // painted steam wisps above the steamers
      g.alpha(0.5);
      for (let i = 0; i < 3; i++) {
        const sx = 0.26 + i * 0.045;
        g.c.beginPath();
        g.c.moveTo(g.X(sx), g.Y(0.47));
        g.c.bezierCurveTo(g.X(sx - 0.02), g.Y(0.42), g.X(sx + 0.02), g.Y(0.39), g.X(sx), g.Y(0.345));
        g.c.strokeStyle = '#f3e9f5';
        g.c.lineWidth = 5;
        g.c.lineCap = 'round';
        g.c.stroke();
      }
      g.alpha(1);
      paintJar(g, 0.5, counterY - 0.07, 0.045, 0.07, ch('jar') ? '#2e9d74' : '#b8433a');
      paintBottle(g, 0.552, counterY - 0.078, 0.03, 0.078, '#31556e');
      // skewer grill, right of the cart
      g.rect(0.585, 0.7, 0.15, 0.09, '#3a3230');
      g.rect(0.58, 0.69, 0.16, 0.018, '#54484a');
      g.alpha(0.8);
      for (let i = 0; i < 6; i++) g.circle(0.6 + i * 0.024, 0.696, 0.008, i % 2 ? '#e4572e' : '#f2b04a');
      g.alpha(1);
      g.line(0.6, 0.79, 0.595, 0.88, '#2c2422', 5);
      g.line(0.72, 0.79, 0.725, 0.88, '#2c2422', 5);
      const skewerColors = ['#c96a2e', '#b8433a', '#e8a33d', '#8e5a2e', '#c96a2e'];
      skewerColors.forEach((color, i) => {
        if (i === 2 && ch('skewers')) return;
        const x = 0.602 + i * 0.028;
        g.line(x, 0.695, x + 0.012, 0.6, '#c9a15e', 2.5);
        for (let j = 0; j < 3; j++) {
          g.roundRect(x + 0.002 + j * 0.0025, 0.615 + j * 0.026, 0.02, 0.022, 0.006,
            j === 1 ? '#4e7d3a' : color);
        }
      });
      paintLantern(g, 0.82, 0.42, 0.036, ch('lantern') ? '#2e9d74' : '#e4572e');
      paintLantern(g, 0.68, 0.47, 0.03, '#f2b04a');
      // foreground: vegetable crate, stools, customers, cat
      paintCrate(g, 0.055, 0.86, 0.15, 0.11);
      if (ch('veg')) {
        for (let i = 0; i < 5; i++) {
          const x = 0.075 + i * 0.028;
          g.poly([[x, 0.858], [x + 0.02, 0.858], [x + 0.01, 0.9]], '#e87c1e');
          g.line(x + 0.01, 0.858, x + 0.004, 0.832, '#4e7d3a', 3);
          g.line(x + 0.01, 0.858, x + 0.016, 0.834, '#4e7d3a', 3);
        }
      } else {
        for (let i = 0; i < 5; i++) {
          g.circle(0.08 + i * 0.028, 0.85, 0.02, i % 2 ? '#5e9d4a' : '#4e7d3a');
          g.circle(0.074 + i * 0.028, 0.84, 0.011, '#7db86a');
        }
      }
      const stool = (x, y) => {
        g.ellipse(x, y, 0.032, 0.011, '#8a5a2b');
        g.line(x - 0.02, y + 0.008, x - 0.026, y + 0.055, '#5d3a1e', 4);
        g.line(x + 0.02, y + 0.008, x + 0.026, y + 0.055, '#5d3a1e', 4);
      };
      stool(0.66, 0.9);
      if (!ch('stool')) stool(0.76, 0.89);
      paintPerson(g, 0.3, 0.97, 0.32, '#31556e', '#e8b48c', 'bun', '#e8a33d');
      paintPerson(g, 0.855, 0.955, 0.305, '#7a4a2a', '#c98a5e', 'cone', null, -1);
      if (!ch('cat')) paintCat(g, 0.925, 0.97, 0.042, '#2e2a3a');
      paintBarrel(g, 0.44, 0.875, 0.075, 0.105);
    },
  };
}

// ---------------------------------------------------------------- scene 6
function sceneToyStall() {
  const diffs = [
    { id: 'kite-sky', x: 0.72, y: 0.16, r: 0.06, what: 'The flying kite changed colours' },
    { id: 'kite-tail', x: 0.24, y: 0.6, r: 0.055, what: 'A hanging kite lost its tail' },
    { id: 'pinwheel', x: 0.53, y: 0.665, r: 0.052, what: 'A pinwheel changed colours' },
    { id: 'drum', x: 0.402, y: 0.6, r: 0.052, what: 'The drum lost its zigzag' },
    { id: 'flag', x: 0.196, y: 0.325, r: 0.045, what: 'A bunting flag is missing' },
    { id: 'sign', x: 0.938, y: 0.45, r: 0.052, what: 'The hanging sign was re-lettered' },
    { id: 'lantern', x: 0.86, y: 0.55, r: 0.05, what: 'A lantern turned blue' },
    { id: 'boat', x: 0.68, y: 0.78, r: 0.052, what: "The toy boat's sail changed colour" },
    { id: 'window', x: 0.12, y: 0.37, r: 0.05, what: 'The round window lit up' },
    { id: 'bird', x: 0.45, y: 0.272, r: 0.045, what: 'The bird on the wire flew off' },
    { id: 'bag', x: 0.155, y: 0.87, r: 0.05, what: "The shopper's bag changed colour" },
    { id: 'bulb', x: 0.885, y: 0.2, r: 0.042, what: 'A string-light bulb is missing' },
  ];
  return {
    id: 'toy-stall',
    name: 'Toy & Kite Stall',
    tagline: 'Kites, pinwheels and one very patient cat.',
    seconds: 168,
    diffs,
    paint(g, changed) {
      const ch = (id) => changed.has(id);
      backdrop(g, {
        seed: 6606, sky: ['#101c44', '#1e3268', '#3a4a7e'], roof: '#1a2450', ground: '#3a4066',
        moon: { x: 0.09, y: 0.1, r: 0.034 },
        left: { x: -0.02, y: 0.3, w: 0.24, h: 0.5, wall: '#2a4a6e', trim: '#1a3049' },
        right: { x: 0.79, y: 0.28, w: 0.23, h: 0.52, wall: '#5e3a5e', trim: '#3f263f' },
        puddle: [0.5, 0.95, 0.12],
      });
      roundWindow(g, 0.12, 0.37, 0.032, ch('window'));
      paintSignBoard(g, 0.912, 0.37, 0.052, 0.16, '#2e7d74', '#ffe9b0', 3, ch('sign'));
      // the flying kite, high right, string trailing down to the stall
      g.c.beginPath();
      g.c.moveTo(g.X(0.72), g.Y(0.21));
      g.c.quadraticCurveTo(g.X(0.6), g.Y(0.42), g.X(0.5), g.Y(0.58));
      g.c.strokeStyle = 'rgba(240,230,210,0.55)';
      g.c.lineWidth = 1.6;
      g.c.stroke();
      paintKite(g, 0.72, 0.16, 0.052,
        ch('kite-sky') ? '#2e9d94' : '#e4572e', ch('kite-sky') ? '#f2b04a' : '#31556e');
      paintStringLights(g, 0.0, 0.17, 1.0, 0.14, 0.08, 13,
        ['#ffe9b0', '#ffb3d9', '#a8e0c8', '#ffd98a'], 6706, ch('bulb') ? 11 : -1);
      // a wire across the top with the bird on it
      g.c.beginPath();
      g.c.moveTo(g.X(0.05), g.Y(0.245));
      g.c.quadraticCurveTo(g.X(0.5), g.Y(0.315), g.X(0.95), g.Y(0.25));
      g.c.strokeStyle = 'rgba(12,12,26,0.9)';
      g.c.lineWidth = 2.5;
      g.c.stroke();
      if (!ch('bird')) paintBird(g, 0.45, 0.272, 0.024);
      paintBunting(g, 0.03, 0.26, 0.42, 0.23, 0.06, 8,
        ['#e4572e', '#f2b04a', '#2e9d94', '#b48ae0', '#e88ca0'], ch('flag') ? 3 : -1);
      // toy stall, centre; vendor behind the counter
      paintStallInterior(g, 0.175, 0.475, 0.43, 0.18, '#24304e');
      paintPerson(g, 0.29, 0.66, 0.25, '#2e5e6e', '#e8b48c', 'cap');
      const counterY = paintStall(g, 0.16, 0.46, 0.46, 0.36, '#5d3a1e', '#31556e');
      paintCounterTrim(g, 0.16, counterY, 0.46, '#b8433a', '#ffe9b0');
      paintAwning(g, 0.145, 0.415, 0.49, 0.052, '#2e7d9d', '#f1e4c3', 8);
      // kites hanging from the awning edge
      paintKite(g, 0.24, 0.545, 0.042, '#b48ae0', '#f2b04a', !ch('kite-tail'));
      paintKite(g, 0.36, 0.535, 0.038, '#2e9d74', '#e4572e');
      paintKite(g, 0.475, 0.545, 0.04, '#e88ca0', '#31556e');
      // pinwheels in a bucket on the counter
      paintPinwheel(g, 0.53, 0.665, 0.04, ch('pinwheel') ? ['#2e9d94', '#f2b04a'] : ['#e4572e', '#f2b04a'], 0.4);
      paintPinwheel(g, 0.575, 0.69, 0.034, ['#b48ae0', '#e88ca0'], 1.1);
      paintPinwheel(g, 0.495, 0.7, 0.03, ['#2e9d94', '#ffe9b0'], 2.0);
      g.poly([[0.5, counterY - 0.055], [0.585, counterY - 0.055], [0.572, counterY], [0.513, counterY]], '#8e2f26');
      // drum on the counter, zigzag band
      const drumX = 0.365;
      const drumY = counterY - 0.095;
      g.roundRect(drumX, drumY, 0.075, 0.095, 0.01, '#b8433a');
      g.ellipse(drumX + 0.0375, drumY, 0.0375, 0.013, '#f1e4c3');
      if (!ch('drum')) {
        g.c.beginPath();
        for (let i = 0; i <= 6; i++) {
          const zx = drumX + 0.006 + i * 0.0105;
          const zy = drumY + 0.045 + (i % 2 ? 0.02 : -0.005);
          i === 0 ? g.c.moveTo(g.X(zx), g.Y(zy)) : g.c.lineTo(g.X(zx), g.Y(zy));
        }
        g.c.strokeStyle = '#f6d98a';
        g.c.lineWidth = 3.5;
        g.c.stroke();
      }
      g.line(drumX + 0.01, drumY - 0.035, drumX + 0.03, drumY - 0.005, '#c9a15e', 3.5);
      g.line(drumX + 0.065, drumY - 0.035, drumX + 0.048, drumY - 0.005, '#c9a15e', 3.5);
      // toy boat on a crate, right foreground
      paintCrate(g, 0.6, 0.86, 0.16, 0.11);
      g.poly([[0.615, 0.845], [0.745, 0.845], [0.725, 0.885], [0.635, 0.885]], '#7a4a2a');
      g.rect(0.615, 0.838, 0.13, 0.012, '#9a6a38');
      g.line(0.68, 0.845, 0.68, 0.72, '#5d3a1e', 4);
      g.poly([[0.684, 0.725], [0.684, 0.83], [0.735, 0.83]], ch('boat') ? '#2e9d94' : '#e4572e');
      g.poly([[0.676, 0.74], [0.676, 0.83], [0.635, 0.83]], '#f1e4c3');
      g.poly([[0.68, 0.72], [0.71, 0.732], [0.68, 0.745]], '#f2b04a');
      paintLantern(g, 0.86, 0.55, 0.036, ch('lantern') ? '#3155b8' : '#e88ca0');
      paintLantern(g, 0.075, 0.58, 0.034, '#f2b04a');
      // shoppers and the cat
      paintPerson(g, 0.105, 0.965, 0.315, '#7a4a8e', '#c98a5e', 'bun', ch('bag') ? '#2e9d94' : '#f2b04a');
      paintPerson(g, 0.875, 0.95, 0.3, '#2e5e4e', '#e8b48c', null, '#e4572e', -1);
      paintCat(g, 0.47, 0.97, 0.044, '#e08a3c');
      paintBarrel(g, 0.24, 0.875, 0.075, 0.105);
      paintPinwheel(g, 0.8, 0.78, 0.036, ['#e4572e', '#ffe9b0'], 0.9);
    },
  };
}

// ---------------------------------------------------------------- scene 7
function sceneBookNook() {
  const diffs = [
    { id: 'scroll-sun', x: 0.3, y: 0.412, r: 0.052, what: 'The scroll painting lost its sun' },
    { id: 'book-top', x: 0.547, y: 0.525, r: 0.048, what: 'The top book changed colour' },
    { id: 'lamp', x: 0.72, y: 0.562, r: 0.052, what: 'The reading lamp went out' },
    { id: 'cat', x: 0.155, y: 0.835, r: 0.052, what: 'The cat on the books slipped away' },
    { id: 'sign', x: 0.064, y: 0.425, r: 0.052, what: 'The hanging sign was re-lettered' },
    { id: 'shelf-gap', x: 0.415, y: 0.495, r: 0.05, what: 'A book is missing from the shelf' },
    { id: 'lantern', x: 0.885, y: 0.5, r: 0.05, what: 'A lantern turned violet' },
    { id: 'window', x: 0.885, y: 0.34, r: 0.05, what: 'The round window went dark' },
    { id: 'hairpin', x: 0.645, y: 0.66, r: 0.045, what: "The reader's hairpin ornament changed colour" },
    { id: 'bulb', x: 0.5, y: 0.268, r: 0.042, what: 'A string-light bulb is missing' },
    { id: 'brushes', x: 0.8, y: 0.76, r: 0.048, what: 'A brush is missing from the pot' },
    { id: 'moon', x: 0.14, y: 0.115, r: 0.055, what: 'The moon has a bite taken out of it' },
  ];
  return {
    id: 'book-nook',
    name: 'Book & Scroll Nook',
    tagline: 'Ink, paper, and lamplight till late.',
    seconds: 162,
    diffs,
    paint(g, changed) {
      const ch = (id) => changed.has(id);
      backdrop(g, {
        seed: 7707, sky: ['#161238', '#2a2058', '#4a3060'], roof: '#201a44', ground: '#3d3860',
        moon: { x: 0.14, y: 0.115, r: 0.04, phase: ch('moon') ? 0.5 : 1 },
        left: { x: -0.02, y: 0.29, w: 0.24, h: 0.51, wall: '#3d3460', trim: '#282040' },
        right: { x: 0.79, y: 0.27, w: 0.23, h: 0.53, wall: '#4a3a34', trim: '#30261f' },
        puddle: [0.45, 0.95, 0.1],
      });
      roundWindow(g, 0.885, 0.34, 0.032, !ch('window'));
      paintSignBoard(g, 0.038, 0.34, 0.052, 0.17, '#2a2058', '#f6d98a', 3, ch('sign'));
      paintStringLights(g, 0.0, 0.15, 1.0, 0.17, 0.08, 13,
        ['#ffd98a', '#ffe9b0', '#ffb3a0'], 7807, ch('bulb') ? 6 : -1);
      // book stall with shelves, centre-left; bookseller at the counter's right end
      paintPerson(g, 0.6, 0.66, 0.25, '#4a3a5e', '#e8b48c', 'bun');
      const counterY = paintStall(g, 0.14, 0.44, 0.48, 0.38, '#4a3220', '#3d3460');
      paintCounterTrim(g, 0.14, counterY, 0.48, '#8e2f26', '#f6d98a');
      paintAwning(g, 0.125, 0.4, 0.51, 0.05, '#3d3460', '#c9a15e', 8);
      // two shelf rows of book spines behind the counter
      const spineColors = ['#b8433a', '#31556e', '#2e7d74', '#e8a33d', '#7a4a8e', '#8e5a2e', '#2e5e4e'];
      for (let shelf = 0; shelf < 2; shelf++) {
        const sy = 0.53 + shelf * 0.1;
        g.rect(0.175, sy, 0.41, 0.014, '#4a3220');
        let bx = 0.182;
        let i = 0;
        while (bx < 0.565) {
          const bw = 0.02 + ((i * 37 + shelf * 11) % 5) * 0.0035;
          const bh = 0.072 + ((i * 53 + shelf * 7) % 4) * 0.008;
          const isGap = shelf === 0 && bx > 0.395 && bx < 0.43;
          if (!(isGap && ch('shelf-gap'))) {
            g.roundRect(bx, sy - bh, bw, bh, 0.003, spineColors[(i + shelf * 3) % spineColors.length]);
            g.alpha(0.5);
            g.rect(bx + bw * 0.2, sy - bh + 0.012, bw * 0.6, 0.006, '#f6d98a');
            g.alpha(1);
          }
          bx += bw + 0.004;
          i++;
        }
      }
      // the hanging scroll, left of the shelves (painted here so its sun can vanish)
      const sx = 0.245;
      const sy = 0.355;
      const sw = 0.11;
      const sh = 0.19;
      g.rect(sx, sy, sw, sh, '#f1e4c3');
      g.rect(sx - 0.007, sy - 0.01, sw + 0.014, 0.016, '#5d3a1e');
      g.rect(sx - 0.007, sy + sh - 0.006, sw + 0.014, 0.016, '#5d3a1e');
      if (!ch('scroll-sun')) g.circle(sx + sw * 0.5, sy + sh * 0.3, sw * 0.17, '#c33d2e');
      g.poly([[sx + sw * 0.06, sy + sh * 0.82], [sx + sw * 0.4, sy + sh * 0.48], [sx + sw * 0.66, sy + sh * 0.82]], '#4a3a5e');
      g.alpha(0.65);
      g.poly([[sx + sw * 0.42, sy + sh * 0.86], [sx + sw * 0.7, sy + sh * 0.58], [sx + sw * 0.96, sy + sh * 0.86]], '#4a3a5e');
      g.alpha(1);
      for (let i = 0; i < 3; i++) {
        const bx2 = sx + sw * (0.2 + i * 0.18);
        const by2 = sy + sh * (0.16 + (i % 2) * 0.06);
        g.c.beginPath();
        g.c.arc(g.X(bx2 - 0.011), g.Y(by2), g.R(0.011), Math.PI * 1.15, Math.PI * 1.85);
        g.c.arc(g.X(bx2 + 0.011), g.Y(by2), g.R(0.011), Math.PI * 1.15, Math.PI * 1.85);
        g.c.strokeStyle = '#4a3a5e';
        g.c.lineWidth = 2;
        g.c.stroke();
      }
      // book stacks on the counter; the top book of the tall stack is a difference
      paintBookStack(g, 0.19, counterY - 0.005, 0.09, ['#31556e', '#b8433a', '#2e7d74'], 3, 21);
      const stackTopY = paintBookStack(g, 0.5, counterY - 0.005, 0.095,
        ['#7a4a8e', '#e8a33d', '#2e5e4e'], 3, 22);
      g.roundRect(0.502, stackTopY - 0.032, 0.091, 0.032, 0.004, ch('book-top') ? '#2e9d94' : '#b8433a');
      g.rect(0.51, stackTopY - 0.025, 0.075, 0.018, '#f1e4c3');
      // reading corner, right: lamp, reader with a book, brush pot
      const lampLit = !ch('lamp');
      g.line(0.72, 0.62, 0.72, 0.9, '#3a2c20', 5);
      g.ellipse(0.72, 0.905, 0.04, 0.011, '#3a2c20');
      if (lampLit) g.glow(0.72, 0.565, 0.13, 'rgba(255,205,120,0.55)', 0.6);
      g.poly([[0.675, 0.6], [0.765, 0.6], [0.745, 0.525], [0.695, 0.525]], lampLit ? '#f2b04a' : '#8a7a5e');
      g.ellipse(0.72, 0.6, 0.045, 0.011, lampLit ? '#ffd98a' : '#6e604a');
      // reader holding an open book; hairpin ornament is a difference
      paintPerson(g, 0.635, 0.95, 0.31, '#5e2f4e', '#e8b48c', 'bun');
      g.poly([[0.6, 0.775], [0.635, 0.762], [0.635, 0.815], [0.6, 0.828]], '#f1e4c3');
      g.poly([[0.67, 0.775], [0.635, 0.762], [0.635, 0.815], [0.67, 0.828]], '#e8d9b0');
      g.line(0.635, 0.762, 0.635, 0.815, '#c9b98a', 2);
      g.circle(0.652, 0.652, 0.011, ch('hairpin') ? '#2e9d94' : '#e4572e');
      // brush pot on a small table
      g.ellipse(0.79, 0.865, 0.055, 0.014, '#7d5230');
      g.rect(0.784, 0.865, 0.012, 0.085, '#5d3a1e');
      paintJar(g, 0.768, 0.795, 0.045, 0.07, '#31556e');
      const brushCount = ch('brushes') ? 3 : 4;
      for (let i = 0; i < brushCount; i++) {
        const bx3 = 0.778 + i * 0.009;
        g.line(bx3, 0.8, bx3 + (i - 1.5) * 0.008, 0.735, '#8a5a2b', 3);
        g.poly([[bx3 + (i - 1.5) * 0.008 - 0.005, 0.735], [bx3 + (i - 1.5) * 0.008 + 0.005, 0.735],
                [bx3 + (i - 1.5) * 0.008, 0.712]], '#2e2138');
      }
      paintLantern(g, 0.885, 0.5, 0.036, ch('lantern') ? '#8e5aa8' : '#f2b04a');
      // foreground: crate of books with the cat, a browser
      paintCrate(g, 0.07, 0.875, 0.17, 0.1);
      paintBookStack(g, 0.09, 0.878, 0.08, ['#2e7d74', '#e8a33d'], 2, 31);
      if (!ch('cat')) paintCat(g, 0.155, 0.875, 0.044, '#3a3f52');
      paintPerson(g, 0.925, 0.955, 0.305, '#2e4a5e', '#c98a5e', 'cone', '#b8433a', -1);
      paintBarrel(g, 0.33, 0.88, 0.075, 0.1);
    },
  };
}

// ---------------------------------------------------------------- scene 8
function sceneFireworksFinale() {
  const diffs = [
    { id: 'firework-color', x: 0.3, y: 0.17, r: 0.075, what: 'The big firework changed colour' },
    { id: 'firework-small', x: 0.62, y: 0.12, r: 0.055, what: 'The small firework fizzled out' },
    { id: 'banner', x: 0.5, y: 0.47, r: 0.058, what: 'The festival banner was re-lettered' },
    { id: 'lantern', x: 0.14, y: 0.52, r: 0.05, what: 'A lantern went dark' },
    { id: 'cat', x: 0.815, y: 0.555, r: 0.052, what: 'The rooftop cat slipped away' },
    { id: 'hat', x: 0.38, y: 0.665, r: 0.05, what: "A festival-goer's cap vanished" },
    { id: 'sign', x: 0.058, y: 0.45, r: 0.052, what: 'The hanging sign was re-lettered' },
    { id: 'window', x: 0.16, y: 0.38, r: 0.05, what: 'The round window lit up' },
    { id: 'bulb', x: 0.821, y: 0.344, r: 0.042, what: 'A string-light bulb is missing' },
    { id: 'awning', x: 0.85, y: 0.61, r: 0.06, what: 'The stall awning changed colour' },
    { id: 'bag', x: 0.616, y: 0.875, r: 0.05, what: "A festival-goer's bag changed colour" },
    { id: 'kite', x: 0.9, y: 0.18, r: 0.055, what: 'The festival kite changed colours' },
  ];
  return {
    id: 'fireworks-finale',
    name: 'Fireworks Finale',
    tagline: 'The whole row turns out for the last night.',
    seconds: 156,
    diffs,
    paint(g, changed) {
      const ch = (id) => changed.has(id);
      backdrop(g, {
        seed: 8808, sky: ['#0d1030', '#1e1c4e', '#3d2a5e'], roof: '#181238', ground: '#38345c',
        stars: 130,
        moon: { x: 0.06, y: 0.09, r: 0.03 },
        left: { x: -0.02, y: 0.32, w: 0.24, h: 0.48, wall: '#3d2f52', trim: '#281f3a' },
        right: { x: 0.8, y: 0.34, w: 0.22, h: 0.46, wall: '#2a3a52', trim: '#1a2638' },
        puddle: [0.5, 0.955, 0.14],
      });
      // fireworks over the rooftops
      paintFirework(g, 0.3, 0.17, 0.105, ch('firework-color') ? '#2e9d94' : '#e4572e', 91, 30);
      if (!ch('firework-small')) paintFirework(g, 0.62, 0.12, 0.062, '#f2b04a', 92, 22);
      paintFirework(g, 0.48, 0.26, 0.05, '#b48ae0', 93, 20);
      paintKite(g, 0.9, 0.18, 0.04, ch('kite') ? '#e88ca0' : '#2e9d94', ch('kite') ? '#31556e' : '#f2b04a');
      roundWindow(g, 0.16, 0.38, 0.03, ch('window'));
      paintSignBoard(g, 0.033, 0.37, 0.05, 0.16, '#8e2f26', '#ffe9b0', 3, ch('sign'));
      paintStringLights(g, 0.0, 0.3, 1.0, 0.27, 0.075, 14,
        ['#ffd98a', '#ff9d6b', '#ffb3d9', '#a8e0c8'], 8908, ch('bulb') ? 11 : -1);
      // the great festival banner strung across the street
      g.line(0.3, 0.4, 0.7, 0.4, '#4a3220', 4);
      g.roundRect(0.405, 0.405, 0.19, 0.13, 0.01, '#8e2f26');
      g.c.save();
      g.stroke('#f6d98a', 3);
      g.c.beginPath();
      g.c.roundRect(g.X(0.412), g.Y(0.412), g.X(0.176), g.Y(0.116), g.R(0.008));
      g.c.stroke();
      g.c.restore();
      // three big glyphs across the banner; flip re-letters them
      const glyphSeed = ch('banner') ? 4242 : 1717;
      for (let i = 0; i < 3; i++) {
        paintSignBoardGlyph(g, 0.445 + i * 0.055, 0.47, 0.042, '#f6d98a', glyphSeed + i * 131);
      }
      // stalls either side, crowd in the middle distance
      const counterY = paintStall(g, 0.05, 0.56, 0.3, 0.3, '#5d3a1e', '#6e3b2a');
      paintCounterTrim(g, 0.05, counterY, 0.3, '#31556e', '#ffe9b0');
      paintAwning(g, 0.04, 0.525, 0.32, 0.045, '#b8433a', '#f1e4c3', 7);
      paintFruitPile(g, 0.13, counterY - 0.01, 0.023, ['#f08a24', '#f49c2e'], 3);
      paintJar(g, 0.24, counterY - 0.07, 0.05, 0.07, '#31556e');
      paintLantern(g, 0.14, 0.52, 0.034, '#e4572e', 'rgba(90,20,10,0.45)', !ch('lantern'));
      const counterY2 = paintStall(g, 0.7, 0.62, 0.28, 0.24, '#5d3a1e', '#2e5e4e');
      paintCounterTrim(g, 0.7, counterY2, 0.28, '#8e2f26', '#f6d98a');
      paintAwning(g, 0.69, 0.585, 0.3, 0.045, ch('awning') ? '#7a4a8e' : '#2e7d74', '#f1e4c3', 7);
      paintSteamerStack(g, 0.78, counterY2 - 0.005, 0.1, 2, true);
      paintBottle(g, 0.9, counterY2 - 0.075, 0.03, 0.075, '#b8433a');
      // rooftop cat perched on the awning edge
      if (!ch('cat')) paintCat(g, 0.815, 0.588, 0.04, '#2e2a3a');
      paintLantern(g, 0.955, 0.52, 0.034, '#f2b04a');
      paintLantern(g, 0.045, 0.68, 0.032, '#e88ca0');
      // the festival crowd
      paintPerson(g, 0.38, 0.96, 0.315, '#b8433a', '#e8b48c', ch('hat') ? null : 'cap', '#f2b04a');
      paintPerson(g, 0.47, 0.945, 0.3, '#31556e', '#c98a5e', 'cone');
      paintPerson(g, 0.565, 0.965, 0.32, '#2e7d74', '#e8b48c', 'bun', ch('bag') ? '#e4572e' : '#b48ae0');
      paintPerson(g, 0.655, 0.94, 0.295, '#7a4a2a', '#c98a5e', null, null, -1);
      paintPerson(g, 0.24, 0.95, 0.305, '#5e2f4e', '#e8b48c', 'bun', '#2e9d94');
      // sparklers in two hands
      for (const [sx, sy] of [[0.435, 0.8], [0.61, 0.815]]) {
        g.glow(sx, sy, 0.045, 'rgba(255,220,150,0.6)', 0.65);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + sx * 10;
          g.line(sx, sy, sx + Math.cos(a) * 0.022, sy + Math.sin(a) * 0.02, '#ffe9b0', 2);
        }
        g.circle(sx, sy, 0.006, '#fff6e0');
      }
      paintCrate(g, 0.86, 0.885, 0.11, 0.09);
      paintBarrel(g, 0.12, 0.885, 0.072, 0.1);
    },
  };
}

// One big brush glyph, used on the festival banner (kept here so scenes.js owns its lettering).
function paintSignBoardGlyph(g, cx, cy, size, color, seed) {
  let s = seed >>> 0;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const half = size / 2;
  for (let i = 0; i < 5; i++) {
    if (rng() < 0.5) {
      const yy = cy - half + rng() * size;
      g.line(cx - half * (0.4 + rng() * 0.6), yy, cx + half * (0.4 + rng() * 0.6), yy, color, 5);
    } else {
      const xx = cx - half + rng() * size;
      g.line(xx, cy - half * (0.4 + rng() * 0.6), xx, cy + half * (0.4 + rng() * 0.6), color, 5);
    }
  }
}

export const SCENES = [
  sceneLanternCorner(),
  sceneFruitArcade(),
  sceneTeaHouse(),
  sceneSilkRow(),
  sceneDumplingAlley(),
  sceneToyStall(),
  sceneBookNook(),
  sceneFireworksFinale(),
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);

// Paint one panel of a scene into an offscreen canvas at PANEL_SCALE resolution.
// `changed` is the set of difference ids worked into the twin; empty for the original.
export function renderPanel(scene, changed, panelW, panelH, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(panelW * scale);
  canvas.height = Math.round(panelH * scale);
  const ctx = canvas.getContext('2d');
  const g = new G(ctx, canvas.width, canvas.height);
  scene.paint(g, changed);
  return canvas;
}
