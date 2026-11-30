// ==========================================================
// audio.js — tiny Web Audio helpers for the Siri/Memoji sounds
// ==========================================================

// Generates a short white-noise buffer.
export function noiseBuffer(ctx, duration, channels = 1) {
  const buffer = ctx.createBuffer(channels, ctx.sampleRate * duration, ctx.sampleRate);
  for (let c = 0; c < channels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

// Shared AudioContext, created on first user interaction.
let _audioCtx = null;
export function unlockAudio() {
  if (!_audioCtx) _audioCtx = new AudioContext();
  if (_audioCtx.state === 'suspended') _audioCtx.resume();
  return _audioCtx;
}
export function readyAudio() {
  return _audioCtx?.state === 'running' ? _audioCtx : null;
}

// Plays a list of [pitch (Hz), delay (s)] notes.
export function tones(notes, volume) {
  const ctx = unlockAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const out = ctx.createGain();
  out.gain.value = volume;
  out.connect(ctx.destination);
  for (const [pitch, delay] of notes) {
    const start = now + delay;
    const tone = ctx.createOscillator();
    tone.type = 'sine';
    tone.frequency.value = pitch;
    const fade = ctx.createGain();
    fade.gain.setValueAtTime(0.0001, start);
    fade.gain.exponentialRampToValueAtTime(1, start + 0.02);
    fade.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
    tone.connect(fade).connect(out);
    tone.start(start);
    tone.stop(start + 0.55);
  }
}

// Keyboard tick: short burst of filtered noise.
let tickNoise = null;
export function keyClick(deep = false) {
  const ctx = readyAudio();
  if (!ctx) return;
  tickNoise ??= noiseBuffer(ctx, 0.015, 3);
  const now = ctx.currentTime;
  const noise = ctx.createBufferSource();
  noise.buffer = tickNoise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = (deep ? 1500 : 2600) * (0.9 + Math.random() * 0.2);
  filter.Q.value = 1.4;
  const volume = ctx.createGain();
  volume.gain.value = deep ? 0.22 : 0.16;
  noise.connect(filter).connect(volume).connect(ctx.destination);
  noise.start(now);
}