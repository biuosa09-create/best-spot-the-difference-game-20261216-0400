// WebAudio synth for Lantern Row — every sound is generated, nothing is loaded.
// Finds ring a pentatonic chime that climbs with your streak; a wrong click thuds,
// a hint shimmers, and clearing a scene plays a little festival arpeggio.

let ctx = null;
let master = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export function isMuted() { return muted; }

function audio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

// Browsers only let audio start from a gesture; call this on the first click or key.
export function unlockAudio() {
  const a = audio();
  if (a && a.state === 'suspended') a.resume();
}

function tone(freq, { type = 'sine', at = 0, dur = 0.25, vol = 0.3, slideTo = null } = {}) {
  const a = audio();
  if (!a || muted) return;
  const t0 = a.currentTime + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ at = 0, dur = 0.12, vol = 0.12, freq = 2400 } = {}) {
  const a = audio();
  if (!a || muted) return;
  const t0 = a.currentTime + at;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buffer = a.createBuffer(1, len, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buffer;
  const filter = a.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.9;
  const gain = a.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

// Pentatonic ladder: each streak level rings one note higher.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export function playFind(streak) {
  const note = LADDER[Math.min(streak, LADDER.length - 1)];
  tone(note, { type: 'sine', dur: 0.42, vol: 0.32 });
  tone(note * 2, { type: 'sine', dur: 0.3, vol: 0.12 });
  tone(note * 1.5, { type: 'triangle', at: 0.05, dur: 0.3, vol: 0.14 });
  noiseBurst({ dur: 0.08, vol: 0.05, freq: 5200 });
}

export function playWrong() {
  tone(164.81, { type: 'triangle', dur: 0.22, vol: 0.26, slideTo: 130.81 });
  tone(110, { type: 'sine', dur: 0.26, vol: 0.2 });
}

export function playHint() {
  tone(1567.98, { type: 'sine', dur: 0.5, vol: 0.14 });
  tone(2093, { type: 'sine', at: 0.09, dur: 0.55, vol: 0.11 });
  tone(2637, { type: 'sine', at: 0.18, dur: 0.6, vol: 0.08 });
}

export function playClick() {
  tone(880, { type: 'triangle', dur: 0.07, vol: 0.12 });
}

export function playTick() {
  tone(1174.66, { type: 'square', dur: 0.045, vol: 0.05 });
}

export function playStar(index) {
  tone(LADDER[3 + index], { type: 'sine', dur: 0.5, vol: 0.26 });
  tone(LADDER[3 + index] * 2, { type: 'sine', dur: 0.35, vol: 0.09 });
}

export function playComplete() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    tone(f, { type: 'triangle', at: i * 0.11, dur: 0.5, vol: 0.24 }));
  noiseBurst({ at: 0.4, dur: 0.25, vol: 0.06, freq: 3600 });
}

export function playTimeUp() {
  [392, 329.63, 261.63].forEach((f, i) =>
    tone(f, { type: 'triangle', at: i * 0.16, dur: 0.42, vol: 0.22 }));
}

export function playWin() {
  [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, { type: 'triangle', at: i * 0.13, dur: 0.65, vol: 0.24 }));
  [0, 0.25, 0.5].forEach((at) => noiseBurst({ at: 0.7 + at, dur: 0.3, vol: 0.07, freq: 3000 + at * 2400 }));
}
