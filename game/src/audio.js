// Every sound in the game is synthesised here with WebAudio: short
// oscillator blips and filtered noise, no audio files and no network.
// The context is created on the first player gesture, so a silent page
// load (or a headless screenshot) never trips an autoplay block.
let context = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  } catch {
    context = null;
  }
  return context;
}

/** Call from the first pointer or key gesture. Safe to call any time. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = Boolean(value);
}

function tone(freq, duration, type, volume, when = 0, slideTo = null) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  } catch {
    // A headless browser without audio must never break the game.
  }
}

function noiseBurst(duration, volume, filterFreq, when = 0) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + when;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(start);
  } catch {
    // Audio is decoration; the game plays on without it.
  }
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.12); },
  plant() { tone(320, 0.09, 'sine', 0.18, 0, 520); tone(520, 0.1, 'sine', 0.12, 0.05, 760); },
  water() { noiseBurst(0.35, 0.22, 1400); tone(240, 0.3, 'sine', 0.06, 0, 140); },
  harvest(combo) {
    const base = 523 + Math.min(combo, 6) * 40;
    tone(base, 0.1, 'triangle', 0.16);
    tone(base * 1.25, 0.1, 'triangle', 0.16, 0.07);
    tone(base * 1.5, 0.16, 'triangle', 0.16, 0.14);
  },
  coin() { tone(988, 0.08, 'square', 0.07); tone(1319, 0.14, 'square', 0.07, 0.06); },
  weed() { noiseBurst(0.12, 0.18, 900); tone(180, 0.12, 'sawtooth', 0.08, 0, 90); },
  pest() { tone(880, 0.05, 'square', 0.08); tone(1175, 0.07, 'square', 0.08, 0.05); },
  error() { tone(160, 0.16, 'sawtooth', 0.1, 0, 110); },
  season() {
    [523, 659, 784, 1047].forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.12, i * 0.09));
  },
  dayEnd() { tone(392, 0.18, 'triangle', 0.12); tone(330, 0.24, 'triangle', 0.12, 0.14); },
  wither() { tone(220, 0.3, 'sawtooth', 0.07, 0, 130); },
};
