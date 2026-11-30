// ==========================================================
// memoji.js — "Siri, turn me into a Memoji"
// ==========================================================

import { noiseBuffer, unlockAudio, readyAudio } from './audio.js';
import { savedLook, setLook } from './look.js';
import { lessMotion, wait } from './utils.js';
import { getPortfolioData } from './data-store.js';

const AVATAR_DATA = getPortfolioData().widgets?.avatar || {};
const LOOKS = AVATAR_DATA.looks || {
  memoji: {
    prompt: 'Turn me into a Memoji',
    done: 'Siri turned Ankur into a Memoji.',
    button: 'Ask Siri to change Ankur back to pixel art',
    label: 'Change me back',
  },
  pixel: {
    prompt: 'Change me back',
    done: 'Ankur is back to pixel art.',
    button: 'Ask Siri to turn Ankur into a Memoji',
    label: 'Memoji me',
  },
};

const tile = document.querySelector('.tile--avatar');
if (tile) setUp(tile);

function setUp(tile) {
  const button = tile.querySelector('.siri-button');
  const label = tile.querySelector('.siri-label');
  const bar = tile.querySelector('.siri-bar');
  const text = tile.querySelector('.siri-text');
  const status = tile.querySelector('.siri-status');
  const pixel = tile.querySelector('.avatar-pixel');
  const memoji = tile.querySelector('.avatar-memoji');
  const pixelAlt = pixel.alt;

  const pause = ms => wait(lessMotion() ? Math.min(ms, 200) : ms);

  function settle(next) {
    const look = LOOKS[next];
    tile.dataset.look = next;
    pixel.alt = next === 'memoji' ? '' : pixelAlt;
    memoji.alt = next === 'memoji' ? (AVATAR_DATA.memojiAlt || 'Memoji of Ankur: a cartoon version of his photo') : '';
    button.setAttribute('aria-label', look.button);
    button.setAttribute('aria-pressed', String(next === 'memoji'));
    label.textContent = look.label;
  }

  // Already a Memoji from an earlier visit: show it straight away
  if (savedLook() === 'memoji') {
    memoji.loading = 'eager';
    tile.classList.add('is-instant');
    settle('memoji');
    requestAnimationFrame(() => requestAnimationFrame(() => tile.classList.remove('is-instant')));
  }

  // Pause Siri animation while tile is off screen; hint on first view
  let hinted = false;
  new IntersectionObserver(([entry]) => {
    tile.classList.toggle('is-away', !entry.isIntersecting);
    if (entry.intersectionRatio >= 0.6 && !hinted && tile.dataset.look === 'pixel') {
      hinted = true;
      setTimeout(() => tile.classList.add('is-hinting'), 1500);
      setTimeout(() => tile.classList.remove('is-hinting'), 4500);
    }
  }, { threshold: [0, 0.6] }).observe(tile);

  let busy = false;

  button.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    tile.classList.add('was-used');
    tile.classList.remove('is-hinting');
    const next = tile.dataset.look === 'memoji' ? 'pixel' : 'memoji';
    const look = LOOKS[next];
    status.textContent = '';

    // 1. Siri wakes up
    chime();
    tile.classList.add('is-busy', `to-${next}`, 'is-asking');
    await pause(600);

    // 2. Request typed in
    await type(look.prompt);
    await pause(400);
    bar.classList.add('is-sent');
    keyClick(true);
    await pause(220);

    // 3. Bar slides away, picture shimmers
    tile.classList.remove('is-asking');
    tile.classList.add('is-making');
    await Promise.all([pause(1600), memoji.decode().catch(() => {})]);

    // 4. New look fades in
    settle(next);
    setLook(next);
    tile.classList.remove('is-making');
    if (next === 'memoji') sparkle();
    await pause(900);

    // 5. Siri goes away
    tile.classList.remove('is-busy', `to-${next}`);
    bar.classList.remove('has-text', 'is-sent');
    text.textContent = '';
    status.textContent = look.done;
    busy = false;
  });

  async function type(words) {
    bar.classList.add('has-text');
    if (lessMotion()) { text.textContent = words; return; }
    text.textContent = '';
    for (const letter of words) {
      text.textContent += letter;
      keyClick(letter === ' ');
      await pause(45 + Math.random() * 55 + (letter === ' ' ? 50 : 0));
    }
  }
}

// ---------- Sounds ----------

function tones(notes, volume) {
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

let tickNoise = null;
function keyClick(deep = false) {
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

const chime = () => tones([[523.25, 0], [783.99, 0.1]], 0.16);
const sparkle = () => tones([[1046.5, 0], [1318.5, 0.07], [1568, 0.14], [2093, 0.21]], 0.07);