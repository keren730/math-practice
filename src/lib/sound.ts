// Sound effects, generated with the Web Audio API (no audio files to ship). A mute setting is kept on the
// device. Browsers only start audio after a tap; every sound here follows a tap, so that is fine.
import { KEY } from '../config';

export type Sound = 'correct' | 'wrong' | 'win';

const MUTE_KEY = KEY + '-mute';
const readMuted = () => { try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; } };

let muted = readMuted();
const listeners = new Set<() => void>();

export const isMuted = () => muted;
export function setMuted(v: boolean) {
  muted = v;
  try { localStorage.setItem(MUTE_KEY, v ? '1' : '0'); } catch { /* ignore */ }
  listeners.forEach(l => l());
}
export function subscribeMuted(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; }

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return Ctor ? (ctx = new Ctor()) : null;
}

// One note: a quick fade-in and an exponential fade-out so it never clicks.
function note(c: AudioContext, freq: number, at: number, dur: number, type: OscillatorType, volume: number) {
  const osc = c.createOscillator(), gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

// Counting along in a table: each step is one note higher (a pentatonic scale, so it always sounds pleasant).
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];

/** The note for step i (0 to 9) of counting along. */
export function playNote(i: number) {
  if (muted) return;
  try {
    const c = audio();
    if (!c) return;
    if (c.state === 'suspended') void c.resume();
    note(c, SCALE[Math.max(0, Math.min(SCALE.length - 1, i))], c.currentTime, 0.35, 'sine', 0.16);
  } catch { /* sound is a bonus: never break the app */ }
}

/** A bright two-note "ding" for a right answer; a soft, low "boop" (never a buzzer) for a wrong one;
 *  a rising fanfare when a practice ends well. */
export function playSound(s: Sound) {
  if (muted) return;
  try {
    const c = audio();
    if (!c) return;
    if (c.state === 'suspended') void c.resume();
    const t = c.currentTime;
    if (s === 'correct') { note(c, 784, t, 0.18, 'sine', 0.18); note(c, 1047, t + 0.09, 0.3, 'sine', 0.18); }
    else if (s === 'win') [523, 659, 784, 1047].forEach((f, i) => note(c, f, t + i * 0.11, i === 3 ? 0.5 : 0.2, 'sine', 0.18));
    else { note(c, 262, t, 0.16, 'triangle', 0.1); note(c, 220, t + 0.1, 0.22, 'triangle', 0.1); }
  } catch { /* sound is a bonus: never break the app */ }
}
