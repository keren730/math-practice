import { afterEach, beforeEach, expect, test, vi } from 'vitest';

// A fake Web Audio: counts the notes that would be played.
let notes: { freq: number; type: string }[];
class FakeAudioContext {
  state = 'running'; currentTime = 0; destination = {};
  resume() { return Promise.resolve(); }
  createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n: unknown) => n }; }
  createOscillator() {
    const o = { type: '', frequency: { value: 0 }, connect: (n: unknown) => n, start() { notes.push({ freq: o.frequency.value, type: o.type }); }, stop() {} };
    return o;
  }
}

beforeEach(() => { notes = []; vi.resetModules(); localStorage.clear(); vi.stubGlobal('AudioContext', FakeAudioContext); });
afterEach(() => vi.unstubAllGlobals());

test('a right answer plays a bright two-note ding, a wrong one a low boop', async () => {
  const { playSound } = await import('./sound');
  playSound('correct');
  expect(notes.map(n => n.freq)).toEqual([784, 1047]);
  notes = [];
  playSound('wrong');
  expect(notes).toHaveLength(2);
  expect(Math.max(...notes.map(n => n.freq))).toBeLessThan(400);        // low and soft, not a buzzer
});

test('finishing well plays a rising fanfare', async () => {
  const { playSound } = await import('./sound');
  playSound('win');
  const f = notes.map(n => n.freq);
  expect(f).toHaveLength(4);
  expect([...f].sort((a, b) => a - b)).toEqual(f);                       // each note higher than the last
});

test('counting along plays one note per step, each higher than the last, and respects mute', async () => {
  const { playNote, setMuted } = await import('./sound');
  const before = notes.length;
  for (let i = 0; i < 10; i++) playNote(i);
  const f = notes.slice(before).map(n => n.freq);
  expect(f).toHaveLength(10);
  expect([...f].sort((x, y) => x - y)).toEqual(f);
  setMuted(true);
  playNote(3);
  expect(notes.length).toBe(before + 10);
  setMuted(false);
});

test('muting silences everything and is remembered on the device', async () => {
  const { playSound, setMuted, isMuted } = await import('./sound');
  setMuted(true);
  playSound('correct');
  expect(notes).toHaveLength(0);
  expect(isMuted()).toBe(true);
  vi.resetModules();
  expect((await import('./sound')).isMuted()).toBe(true);               // read back from localStorage
  (await import('./sound')).setMuted(false);
  (await import('./sound')).playSound('correct');
  expect(notes).toHaveLength(2);
});

test('without Web Audio support nothing breaks', async () => {
  vi.stubGlobal('AudioContext', undefined);
  const { playSound } = await import('./sound');
  expect(() => playSound('correct')).not.toThrow();
});
