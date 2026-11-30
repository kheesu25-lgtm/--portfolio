/** Short, synthesized interface sounds with a shared volume and limiter. */
const KEY = "oip-sound";
const VOLUME = 0.64;
const SILENCE = 0.0001;

interface SoundEngine {
  context: AudioContext;
  output: GainNode;
  noise: AudioBuffer;
}

let engine: SoundEngine | undefined;
let unlocked = false;
let muted = false;
try { muted = localStorage.getItem(KEY) === "off"; } catch { /* Storage can be disabled. */ }

const listeners = new Set<() => void>();
export const isMuted = () => muted;
export const subscribeMute = (fn: () => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

export function setMuted(value: boolean) {
  muted = value;
  try { localStorage.setItem(KEY, value ? "off" : "on"); } catch { /* Storage can be disabled. */ }
  if (engine) {
    const now = engine.context.currentTime;
    engine.output.gain.cancelScheduledValues(now);
    engine.output.gain.setTargetAtTime(value ? 0 : VOLUME, now, 0.012);
  }
  listeners.forEach((fn) => fn());
}

function audio() {
  if (muted || !unlocked) return;
  if (!engine || engine.context.state === "closed") {
    const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Audio) return;
    const context = new Audio();
    const output = context.createGain();
    const compressor = context.createDynamicsCompressor();
    output.gain.value = VOLUME;
    compressor.threshold.value = -14;
    compressor.ratio.value = 5;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.12;
    output.connect(compressor).connect(context.destination);
    const noise = context.createBuffer(1, Math.ceil(context.sampleRate * 2), context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    engine = { context, output, noise };
  }
  if (engine.context.state === "suspended") void engine.context.resume().catch(() => {});
  return engine;
}

/** Audio starts after the browser receives a user gesture. */
export function unlockAudio() {
  const stop = () => {
    window.removeEventListener("pointerdown", start);
    window.removeEventListener("keydown", start);
  };
  const start = () => {
    unlocked = true;
    audio();
    stop();
  };
  if (!unlocked) {
    window.addEventListener("pointerdown", start);
    window.addEventListener("keydown", start);
  }
  return stop;
}

function envelope(gain: AudioParam, start: number, duration: number, level: number, attack: number) {
  gain.setValueAtTime(SILENCE, start);
  gain.exponentialRampToValueAtTime(level, start + attack);
  gain.exponentialRampToValueAtTime(SILENCE, start + duration);
}

type Tone = {
  at?: number;
  wave?: "sine" | "triangle";
  level?: number;
  to?: number;
  attack?: number;
};

function tone(sound: SoundEngine, frequency: number, duration: number, opts: Tone = {}) {
  const { context, output } = sound;
  const start = context.currentTime + (opts.at ?? 0);
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = opts.wave ?? "sine";
  oscillator.frequency.setValueAtTime(frequency, start);
  if (opts.to) oscillator.frequency.exponentialRampToValueAtTime(opts.to, start + duration);
  envelope(gain.gain, start, duration, opts.level ?? 0.3, opts.attack ?? 0.008);
  oscillator.connect(gain).connect(output);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

function texture(sound: SoundEngine, duration: number, from: number, to: number, level: number, at = 0) {
  const { context, output, noise } = sound;
  const start = context.currentTime + at;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = noise;
  source.loop = true;
  filter.type = "bandpass";
  filter.Q.value = 0.72;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + duration);
  envelope(gain.gain, start, duration, level, Math.min(0.075, duration * 0.25));
  source.connect(filter).connect(gain).connect(output);
  source.start(start);
  source.stop(start + duration);
}

/** A rounded pluck with fast-decaying overtones. */
function pluck(sound: SoundEngine, frequency: number, duration: number, level: number, at = 0) {
  tone(sound, frequency, duration, { at, level });
  tone(sound, frequency * 2, duration * 0.56, { at, level: level * 0.25, attack: 0.005 });
  tone(sound, frequency * 3.01, duration * 0.36, { at, level: level * 0.09, attack: 0.004 });
}

const pitch = { C3: 130.81, C4: 261.63, D4: 293.66, E4: 329.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, C6: 1046.5 };
const partNotes = [pitch.C4, pitch.D4, pitch.E4, pitch.G4, pitch.A4];

let lastHover = -Infinity;
let lastPart = -Infinity;

export const sfx = {
  hover() {
    const sound = audio();
    const now = performance.now();
    if (!sound || now - lastHover < 110) return;
    lastHover = now;
    pluck(sound, pitch.G5, 0.065, 0.105);
  },
  click() {
    const sound = audio();
    if (!sound) return;
    texture(sound, 0.052, 1800, 620, 0.12);
    pluck(sound, pitch.E5, 0.12, 0.18, 0.014);
  },
  select() {
    const sound = audio();
    if (!sound) return;
    pluck(sound, pitch.C5, 0.18, 0.22);
    pluck(sound, pitch.G5, 0.23, 0.16, 0.055);
  },
  land(index = 0) {
    const sound = audio();
    const now = performance.now();
    if (!sound || now - lastPart < 95) return;
    lastPart = now;
    const frequency = partNotes[index % partNotes.length];
    tone(sound, 155, 0.105, { to: 72, level: 0.31, attack: 0.005 });
    texture(sound, 0.065, 1900, 760, 0.16);
    pluck(sound, frequency, 0.21, 0.21, 0.018);
  },
  undo(index = 0) {
    const sound = audio();
    const now = performance.now();
    if (!sound || now - lastPart < 95) return;
    lastPart = now;
    const frequency = partNotes[index % partNotes.length];
    tone(sound, frequency, 0.13, { to: frequency * 0.48, level: 0.15, wave: "triangle" });
    texture(sound, 0.08, 950, 450, 0.08);
  },
  complete() {
    const sound = audio();
    if (!sound) return;
    tone(sound, pitch.C3, 0.55, { level: 0.24, attack: 0.025 });
    pluck(sound, pitch.C5, 0.30, 0.24);
    pluck(sound, pitch.E5, 0.34, 0.22, 0.085);
    pluck(sound, pitch.G5, 0.39, 0.20, 0.17);
    pluck(sound, pitch.C6, 0.48, 0.17, 0.265);
  },
  wipeCover(ms: number) {
    const sound = audio();
    if (!sound) return;
    const duration = ms / 1000;
    for (let i = 0; i < 3; i++) {
      texture(sound, 0.042, 1500 - i * 240, 760, 0.11 - i * 0.015, duration * i * 0.24);
    }
  },
  wipeReveal(ms: number) {
    const sound = audio();
    if (!sound) return;
    texture(sound, 0.085, 740, 1700, 0.09);
    pluck(sound, pitch.C5, 0.15, 0.11, ms / 1000 * 0.36);
  },
  on() {
    const sound = audio();
    if (!sound) return;
    pluck(sound, pitch.C5, 0.15, 0.21);
    pluck(sound, pitch.G5, 0.21, 0.17, 0.065);
  },
};
