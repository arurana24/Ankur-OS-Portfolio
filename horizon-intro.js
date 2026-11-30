// horizon-intro.js — Hyper-Realistic 3D Gargantua Entrance + Cornfield Chase Score + Spatial Bento Docking
import * as THREE from 'three';
import { createGargantuaRenderer } from './gargantua-shader.js?v=3';
import { getPortfolioData, resolveAsset } from './data-store.js';

const root = document.documentElement;
const runway = document.getElementById('hz-runway');
const stage = document.getElementById('hz-stage');
const pageEl = document.querySelector('body > .page');
const gridEl = document.querySelector('body > .page > .grid');
const controlsEl = document.querySelector('.ra-controls');
const navEl = document.querySelector('body > .nav');
const getBodyThemeEl = () => document.querySelector('body > .theme-toggle');
const rewindEl = document.getElementById('hz-rewind');
let dockSpecs = null;
let lastRevealT = -1;

function getDockSpecs() {
  if (!gridEl) return [];
  const tiles = [...gridEl.querySelectorAll(':scope > .tile')];
  const gRect = gridEl.getBoundingClientRect();
  const gCx = gRect.left + gRect.width * 0.5;
  const gCy = gRect.top + Math.min(window.innerHeight * 0.48, Math.max(240, gRect.height * 0.32));
  return tiles.map((tile, i) => {
    const r = tile.getBoundingClientRect();
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;
    const dx = cx - gCx;
    const dy = cy - gCy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const nx = dx / dist;
    const ny = dy / dist;
    return {
      el: tile,
      tx: nx * 96 + (i % 2 === 0 ? -16 : 16),
      ty: ny * 72 + 120 + (i % 4) * 14,
      rot: ((i % 2 === 0 ? -1 : 1) * (1.8 + (i % 3) * 0.7)),
      delay: Math.min(0.42, i * 0.028)
    };
  });
}

function setHomeReveal(t) {
  // t in [0, 1]: spatial per-tile Bento docking into grid positions (reverse on rewind)
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped === 0 && lastRevealT === 0) return;
  if (clamped > 0 && !dockSpecs) dockSpecs = getDockSpecs();
  lastRevealT = clamped;

  const pe = clamped > 0.9 ? 'auto' : 'none';
  if (pageEl) {
    pageEl.style.opacity = String(Math.min(1, clamped * 1.4));
    pageEl.style.transform = 'none';
    pageEl.style.pointerEvents = pe;
  }
  if (dockSpecs) {
    for (const spec of dockSpecs) {
      const span = 1 - spec.delay;
      const localT = Math.max(0, Math.min(1, (clamped - spec.delay) / span));
      const ease = 1 - Math.pow(1 - localT, 3);
      const tx = spec.tx * (1 - ease);
      const ty = spec.ty * (1 - ease);
      const sc = 0.84 + 0.16 * ease;
      const rot = spec.rot * (1 - ease);
      spec.el.style.transition = 'none';
      spec.el.style.opacity = localT === 0 ? '0' : String(Math.min(1, localT * 1.35));
      spec.el.style.transform = clamped >= 0.999
        ? ''
        : `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
    }
  }
  if (controlsEl) {
    const cAlpha = Math.max(0, Math.min(1, (clamped - 0.55) / 0.45));
    controlsEl.style.opacity = String(cAlpha);
    controlsEl.style.pointerEvents = pe;
  }
  [navEl, getBodyThemeEl(), rewindEl].forEach(el => {
    if (!el) return;
    el.style.opacity = String(clamped);
    el.style.pointerEvents = pe;
  });
}

function clearHomeInline() {
  lastRevealT = -1;
  if (dockSpecs) {
    for (const spec of dockSpecs) {
      spec.el.style.opacity = '';
      spec.el.style.transform = '';
      spec.el.style.transition = '';
    }
    dockSpecs = null;
  }
  [pageEl, controlsEl, navEl, document.querySelector('.theme-toggle'), rewindEl].forEach(el => {
    if (!el) return;
    el.style.opacity = '';
    el.style.transform = '';
    el.style.pointerEvents = '';
  });
}

if (runway && stage) {
  if (root.classList.contains('hz-active')) {
    startEntrance(runway, stage, false);
  } else {
    try { sessionStorage.setItem('hz_done', '1'); } catch {}
    const staleAudio = document.getElementById('hz-audio');
    if (staleAudio) {
      staleAudio.pause();
      staleAudio.remove();
    }
    runway.hidden = true;
    stage.hidden = true;
  }

  document.querySelectorAll('#hz-rewind, [data-replay-tour]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (root.classList.contains('hz-active')) return;
      startEntrance(runway, stage, true);
    });
  });
}

function escHtml(str) {
  return String(str ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

/**
 * Manages the scroll-driven Gargantua intro, behind-camera UI debris pull,
 * Cornfield Chase score + Web Audio SFX, and bidirectional Rewind flow.
 */
function startEntrance(runway, stage, isRewind = false) {
  dockSpecs = null;
  lastRevealT = -1;
  root.classList.add('hz-active');
  runway.hidden = false;
  stage.hidden = false;
  stage.style.opacity = isRewind ? '0' : '1';
  if (isRewind) {
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { window.scrollTo(0, 0); }
    setHomeReveal(1);
  } else {
    setHomeReveal(0);
  }

  const canvas = document.getElementById('hz-canvas');
  const sparksCanvas = document.getElementById('hz-sparks');
  const sparksCtx = sparksCanvas.getContext('2d');
  const debrisStage = document.getElementById('hz-debris');
  debrisStage.innerHTML = '';
  const elCue = document.getElementById('hz-cue');
  const elMsg = document.getElementById('hz-msg');
  const skipBtn = document.getElementById('hz-skip');
  const hz = getPortfolioData().horizon || {};
  const HORIZON_COPY = hz.copy || {};
  const HORIZON_CARDS = Array.isArray(hz.cards) ? hz.cards : [];
  if (elCue && HORIZON_COPY.cue) elCue.textContent = HORIZON_COPY.cue;
  if (elMsg) {
    const kickerEl = elMsg.querySelector('.hz-msg-kicker');
    const line1El = elMsg.querySelector('.hz-msg-line1');
    const line2El = elMsg.querySelector('.hz-msg-line2');
    if (kickerEl && HORIZON_COPY.kicker !== undefined) kickerEl.textContent = HORIZON_COPY.kicker;
    if (line1El && HORIZON_COPY.line1) line1El.textContent = HORIZON_COPY.line1;
    if (line2El && (HORIZON_COPY.line2Prefix || HORIZON_COPY.line2Highlight)) {
      const prefix = escHtml(HORIZON_COPY.line2Prefix || '');
      const hi = escHtml(HORIZON_COPY.line2Highlight || '');
      const suffix = escHtml(HORIZON_COPY.line2Suffix ?? '.');
      line2El.innerHTML = `${prefix} <strong class="hz-msg-product">${hi}</strong>${suffix}`;
    }
  }
  if (skipBtn) {
    skipBtn.textContent = HORIZON_COPY.skipLabel || 'Explore the Portfolio';
    skipBtn.style.opacity = isRewind ? '0' : '1';
    skipBtn.style.pointerEvents = isRewind ? 'none' : 'auto';
  }

  // =========================================================================
  // HANS ZIMMER "CORNFIELD CHASE" + INTERSTELLAR SFX (SUB-BASS, CLOCK, ZAP)
  // =========================================================================
  const CORNFIELD_URL = hz.audioUrl || 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/3a/ee/23/3aee2300-f6f7-a006-e20f-28092e814cbe/mzaf_1624587954644600228.plus.aac.p.m4a';

  const AudioEngine = (() => {
    let ctx = null, sfxGain = null, subGain = null;
    let lastTickMs = 0, isHardCut = false, stopped = false, waitingForGesture = false;

    const existingAudio = document.getElementById('hz-audio');
    const track = existingAudio || new Audio();
    if (!existingAudio || track.getAttribute('src') !== CORNFIELD_URL) {
      track.src = CORNFIELD_URL;
    }
    track.loop = true;
    track.preload = 'auto';
    track.muted = false;
    track.volume = 0.55;
    if (isRewind) {
      try { track.currentTime = 0; } catch {}
    }

    function initSfx() {
      if (ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.0001;
      sfxGain.connect(ctx.destination);

      // Deep sub-bass gravity rumble (no melodic clash with Cornfield Chase)
      subGain = ctx.createGain();
      subGain.gain.value = 0.22;
      subGain.connect(sfxGain);
      [36.71, 37.2, 55.0].forEach(freq => {
        const s = ctx.createOscillator();
        s.type = 'sine';
        s.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = 0.16;
        s.connect(g).connect(subGain);
        s.start();
      });
    }

    function playTick(approach) {
      if (!ctx || ctx.state !== 'running' || isHardCut) return;
      const now = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(1240, now);
      o.frequency.exponentialRampToValueAtTime(340, now + 0.025);
      g.gain.setValueAtTime(0.05 + approach * 0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
      o.connect(g).connect(sfxGain);
      o.start(now); o.stop(now + 0.045);
    }

    function tryPlay({ fromGesture = false } = {}) {
      if (stopped || isHardCut) return;
      initSfx();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (fromGesture) waitingForGesture = false;
      if (!track.paused) {
        waitingForGesture = false;
        return;
      }
      const p = track.play();
      if (p && typeof p.then === 'function') {
        p.then(() => { waitingForGesture = false; }).catch(err => {
          if (err && err.name === 'NotAllowedError') waitingForGesture = true;
        });
      }
    }

    const onUnlock = () => tryPlay({ fromGesture: true });
    const onRetry = () => { if (!waitingForGesture) tryPlay(); };
    const onVisible = () => { if (!document.hidden) onRetry(); };

    const TRACK_READY_EVENTS = ['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough'];
    const WINDOW_RETRY_EVENTS = ['focus', 'pageshow'];
    const UNLOCK_EVENTS = ['click', 'pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchend', 'keydown', 'wheel', 'scroll'];

    tryPlay();
    TRACK_READY_EVENTS.forEach(ev => track.addEventListener(ev, onRetry));
    WINDOW_RETRY_EVENTS.forEach(ev => window.addEventListener(ev, onRetry, { passive: true }));
    document.addEventListener('visibilitychange', onVisible);
    UNLOCK_EVENTS.forEach(ev => window.addEventListener(ev, onUnlock, { passive: true }));

    return {
      update(p, nowMs) {
        if (p >= 0.72) {
          if (!isHardCut) {
            isHardCut = true;
            track.volume = 0;
            if (ctx && sfxGain) {
              sfxGain.gain.cancelScheduledValues(ctx.currentTime);
              sfxGain.gain.setTargetAtTime(0.0, ctx.currentTime, 0.025);
            }
          }
          return;
        }
        isHardCut = false;
        const approach = Math.min(1, p / 0.72);
        track.volume = Math.min(1, 0.48 + Math.pow(approach, 1.15) * 0.52);
        if (track.paused && !waitingForGesture) tryPlay();

        if (ctx && sfxGain) {
          const t = ctx.currentTime;
          sfxGain.gain.setTargetAtTime(0.24 + approach * 0.46, t, 0.08);
          subGain.gain.setTargetAtTime(0.18 + approach * 0.34, t, 0.08);
          if (nowMs - lastTickMs > 1100 - approach * 340) {
            lastTickMs = nowMs;
            playTick(approach);
          }
        }
      },
      playShatter() {
        tryPlay({ fromGesture: true });
        if (!ctx) return;
        const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(920, t);
        o.frequency.exponentialRampToValueAtTime(180, t + 0.14);
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + 0.18);
      },
      stopAll() {
        stopped = true;
        track.volume = 0;
        track.pause();
        if (existingAudio && track === existingAudio) track.remove();
        if (ctx && sfxGain) sfxGain.gain.setTargetAtTime(0.0, ctx.currentTime, 0.05);
        TRACK_READY_EVENTS.forEach(ev => track.removeEventListener(ev, onRetry));
        WINDOW_RETRY_EVENTS.forEach(ev => window.removeEventListener(ev, onRetry));
        document.removeEventListener('visibilitychange', onVisible);
        UNLOCK_EVENTS.forEach(ev => window.removeEventListener(ev, onUnlock));
      }
    };
  })();

  const {
    renderer,
    bhUniforms,
    bloomPass,
    streakGeo,
    streakMat,
    streakData,
    STREAK_COUNT,
    voidCam,
    composer
  } = createGargantuaRenderer(canvas, isRewind);

  const sparks = [];
  const vortexParticles = Array.from({ length: 115 }, (_, i) => ({
    a: Math.random() * Math.PI * 2,
    r: 0.14 + Math.random() * 0.44,
    speed: (0.75 + Math.random() * 1.45) * (i % 7 === 0 ? -0.45 : 1),
    drift: 0.015 + Math.random() * 0.035,
    size: 1.0 + Math.random() * 2.1,
    alpha: 0.25 + Math.random() * 0.65,
    warmth: Math.random()
  }));
  const lightBars = Array.from({ length: 48 }, (_, i) => ({
    a: (i / 48) * Math.PI * 2 + (Math.random() - 0.5) * 0.12,
    r: 0.18 + Math.random() * 0.68,
    speed: 0.16 + Math.random() * 0.22,
    len: 0.055 + Math.random() * 0.075,
    width: 1.8 + Math.random() * 2.2,
    alpha: 0.45 + Math.random() * 0.50,
    warm: Math.random()
  }));

  function spawnSparks(x, y, count = 18) {
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.5;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const burst = 50 + Math.random() * 140;
      const dx = x - cx, dy = y - cy;
      const dist = Math.max(40, Math.hypot(dx, dy));
      // Tangential orbital swirl + outward turbulent shed velocity
      const tx = -dy / dist, ty = dx / dist;
      const swirl = 120 + Math.random() * 180;
      sparks.push({
        x: x + (Math.random() - 0.5) * 34,
        y: y + (Math.random() - 0.5) * 34,
        vx: Math.cos(a) * burst + tx * swirl,
        vy: Math.sin(a) * burst + ty * swirl,
        life: 1.0,
        size: 1.4 + Math.random() * 2.5
      });
    }
  }

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bhUniforms.uRes.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
    voidCam.aspect = w / h; voidCam.updateProjectionMatrix();
    sparksCanvas.width = w; sparksCanvas.height = h;
    if (lastRevealT <= 0.05) dockSpecs = null;
  }
  window.addEventListener('resize', resize);
  resize();

  const BRAND_SVG = {
    ig: `<svg viewBox="0 0 24 24"><defs><linearGradient id="hzIg" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#f09433"/><stop offset="50%" stop-color="#dc2743"/><stop offset="100%" stop-color="#bc1888"/></linearGradient></defs><rect width="24" height="24" rx="6" fill="url(#hzIg)"/><rect x="5" y="5" width="14" height="14" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1" fill="#fff"/></svg>`,
    fb: `<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="12" fill="#1877F2"/><path d="M15.4 12.8l.4-2.7h-2.6V8.4c0-.7.36-1.45 1.52-1.45H15.9V4.67S14.83 4.5 13.81 4.5c-2.13 0-3.52 1.29-3.52 3.63v2.05H7.9v2.7h2.39V20h2.91v-7.12h2.2z" fill="#fff"/></svg>`,
    slack: `<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#fff"/><path d="M6.5 14.2a1.7 1.7 0 1 1-1.7-1.7h1.7v1.7zm.85 0a1.7 1.7 0 1 1 3.4 0v4.25a1.7 1.7 0 1 1-3.4 0V14.2z" fill="#E01E5A"/><path d="M9.8 6.5a1.7 1.7 0 1 1 1.7-1.7v1.7H9.8zm0 .85a1.7 1.7 0 1 1 0 3.4H5.55a1.7 1.7 0 1 1 0-3.4H9.8z" fill="#36C5F0"/><path d="M17.5 9.8a1.7 1.7 0 1 1 1.7 1.7h-1.7V9.8zm-.85 0a1.7 1.7 0 1 1-3.4 0V5.55a1.7 1.7 0 1 1 3.4 0V9.8z" fill="#2EB67D"/><path d="M14.2 17.5a1.7 1.7 0 1 1-1.7 1.7v-1.7h1.7zm0-.85a1.7 1.7 0 1 1 0-3.4h4.25a1.7 1.7 0 1 1 0 3.4H14.2z" fill="#ECB22E"/></svg>`,
    wa: `<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#25D366"/><path d="M12 4.5a7.4 7.4 0 0 0-6.4 11.1L4.6 19.5l4-.98A7.4 7.4 0 1 0 12 4.5zm4.1 10.4c-.18.5-1.02.94-1.42 1-.37.06-.84.08-1.36-.08a11.8 11.8 0 0 1-4.8-3.6c-.74-.96-1.08-1.95-.76-2.85.15-.44.58-.86.95-.93.24-.04.48.02.66.44l.62 1.48c.1.24.04.46-.1.64l-.37.44c-.12.14-.14.32-.02.52.34.56.92 1.24 1.66 1.74.22.14.4.12.56-.04l.46-.5c.16-.18.38-.22.62-.12l1.46.68c.26.12.42.3.34.62z" fill="#fff"/></svg>`,
    mail: `<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#007AFF"/><path d="M5 8.5l7 4.8 7-4.8M5.5 7h13A1.5 1.5 0 0 1 20 8.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 15.5v-7A1.5 1.5 0 0 1 5.5 7z" fill="none" stroke="#fff" stroke-width="1.7"/></svg>`,
    cal: `<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#fff"/><rect width="24" height="7" rx="6" fill="#FF3B30"/><rect y="4" width="24" height="3" fill="#FF3B30"/><text x="12" y="19" text-anchor="middle" font-size="10.5" font-weight="700" font-family="-apple-system,sans-serif" fill="#111">29</text></svg>`,
    doc: `<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#FF9F0A"/><rect x="5" y="6.5" width="14" height="9.5" rx="1.5" fill="none" stroke="#fff" stroke-width="1.7"/><path d="M9.5 18.5h5M12 16v2.5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>`,
    aero: `<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#1C1915"/><circle cx="12" cy="12" r="6.8" fill="none" stroke="#FFB85C" stroke-width="1.4" stroke-dasharray="3 2"/><ellipse cx="12" cy="12" rx="9" ry="3.2" transform="rotate(-24 12 12)" fill="none" stroke="#FFD699" stroke-width="1.5"/><circle cx="12" cy="12" r="2.2" fill="#FFD699"/></svg>`,
    product: `<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#0F2233"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#5AC8FA" stroke-width="1.7"/><circle cx="12" cy="12" r="2" fill="#5AC8FA"/><path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2" stroke="#5AC8FA" stroke-width="1.6" stroke-linecap="round"/></svg>`
  };

  const ITEMS = HORIZON_CARDS;
  const VISIBLE_SPAN = Math.min(0.80, Math.max(0.28, 7.2 / Math.max(1, ITEMS.length)));

  const pool = ITEMS.map((item, idx) => {
    const el = document.createElement('div');
    el.className = 'hz-item';
    if (item.kind === 'reel') {
      const thumb = escHtml(resolveAsset(item.src || item.thumb || 'assets/orbit/reel-1.jpg'));
      const avatar = escHtml(resolveAsset(item.avatar || 'assets/apps/notion.svg'));
      const user = escHtml(item.user || '@feed');
      const caption = escHtml(item.caption || item.label || '');
      const audio = escHtml(item.audio || 'Original Audio · Reels');
      const likes = escHtml(item.likes || '24.3K');
      const comments = escHtml(item.comments || '184');
      el.innerHTML = `<div class="deb-reel"><img class="deb-reel-bg" src="${thumb}" alt=""><div class="deb-reel-top"><span class="deb-reel-creator"><img src="${avatar}" alt="">${user}</span><span>REELS</span></div><div class="deb-reel-rail"><span>&#9829;<b>${likes}</b></span><span>&#128172;<b>${comments}</b></span><span>&#8599;</span></div><div class="deb-reel-foot"><div class="deb-reel-meta"><span>${caption}</span><span class="deb-reel-audio">&#9835; ${audio}</span></div><div class="deb-reel-bar"><i></i></div></div></div>`;
    } else if (item.kind === 'wa') {
      const sender = escHtml(item.sender || item.app || 'WhatsApp');
      const time = escHtml(item.time || 'now');
      el.innerHTML = `<div class="deb-wa"><div class="deb-wa-head"><span style="display:inline-flex;align-items:center;gap:6px"><span class="deb-svg-icon" style="width:16px;height:16px">${BRAND_SVG.wa}</span>${sender}</span><span>${time}</span></div><div class="deb-wa-msg"><span>${escHtml(item.text)}</span><span class="deb-wa-ticks">&#10003;&#10003;</span></div></div>`;
    } else if (item.kind === 'ig') {
      el.innerHTML = `<div class="deb-ig"><span class="deb-svg-icon">${BRAND_SVG.ig}</span><div class="debris-copy"><span class="debris-app">${escHtml(item.meta || item.app || 'Instagram')}</span><span class="debris-text">${escHtml(item.text)}</span></div></div>`;
    } else if (item.kind === 'fb') {
      el.innerHTML = `<div class="deb-fb"><span class="deb-svg-icon">${BRAND_SVG.fb}</span><div class="debris-copy"><span class="debris-app">${escHtml(item.meta || item.app || 'Facebook')}</span><span class="debris-text">${escHtml(item.text)}</span></div></div>`;
    } else if (item.kind === 'slack') {
      el.innerHTML = `<div class="deb-slack"><span class="deb-svg-icon">${BRAND_SVG.slack}</span><div class="debris-copy"><span class="debris-app">${escHtml(item.meta || item.app || 'Slack')}</span><span class="debris-text">${escHtml(item.text)}</span></div></div>`;
    } else if (item.kind === 'app' || item.kind === 'app_tile') {
      if (item.img) el.innerHTML = `<div class="deb-app-tile"><img src="${escHtml(resolveAsset(item.img))}" alt=""></div>`;
      else el.innerHTML = `<div class="deb-app-tile"><span class="deb-svg-icon" style="width:100%;height:100%">${BRAND_SVG[item.icon] || BRAND_SVG.slack}</span></div>`;
    } else if (item.kind === 'tab') {
      const sub = item.sub ? `<span class="deb-tab-sub">${escHtml(item.sub)}</span>` : '';
      el.innerHTML = `<div class="deb-tab"><i></i><div class="deb-tab-copy"><span class="deb-tab-title">${escHtml(item.text)}</span>${sub}</div></div>`;
    } else if (item.kind === 'pill') {
      const toneClass = item.tone ? ` deb-pill--${escHtml(item.tone)}` : '';
      const sub = item.sub ? `<span class="deb-pill-sub">&middot; ${escHtml(item.sub)}</span>` : '';
      el.innerHTML = `<div class="deb-pill${toneClass}"><span>${escHtml(item.text)}</span>${sub}</div>`;
    } else if (item.kind === 'win') {
      el.innerHTML = `<div class="deb-win"><div class="deb-win-dots"><span></span><span></span><span></span></div><div class="deb-win-line"></div><div class="deb-win-line deb-win-line--short"></div></div>`;
    } else {
      const svgMarkup = item.svg || BRAND_SVG[item.icon] || BRAND_SVG.cal;
      const toneClass = item.tone ? ` deb-notif--${escHtml(item.tone)}` : '';
      el.innerHTML = `<div class="deb-notif${toneClass}"><span class="deb-svg-icon">${svgMarkup}</span><div class="debris-copy"><span class="debris-app">${escHtml(item.app)}</span><span class="debris-text">${escHtml(item.text)}</span></div></div>`;
    }
    debrisStage.appendChild(el);
    // Spread items across perimeter flanks without blocking the center black hole
    const bandSign = idx % 2 === 0 ? -1 : 1;
    const band = Math.floor(idx / 2) / Math.ceil(ITEMS.length / 2);
    const desktopAngle = (bandSign < 0 ? Math.PI : 0) + (band - 0.5) * 1.45;
    const tbJitter = (((idx >> 1) % 5) - 2) * 0.24;
    const mobileAngle = (bandSign < 0 ? -Math.PI * 0.5 : Math.PI * 0.5) + tbJitter;
    const entry = {
      el,
      progress: (idx * 0.6180339887) % 1.0,
      desktopAngle,
      mobileAngle,
      radBias: 0.84 + ((idx * 37) % 10) * 0.028,
      tilt: (Math.random() - 0.5) * 10,
      speedMul: 0.92 + (idx % 4) * 0.08,
      lastSparkAt: 0,
      captured: null,
      curX: 0,
      curY: 0,
      curZ: 0
    };
    el.addEventListener('click', e => {
      e.stopPropagation();
      if (entry.captured) return;
      const textEl = el.querySelector('.debris-text, .deb-wa-msg span:first-child, .deb-reel-meta span:first-child, .deb-tab-title, .deb-pill span:first-child');
      entry.captured = {
        startMs: performance.now(),
        sx: entry.curX,
        sy: entry.curY,
        sz: entry.curZ,
        textEl,
        origText: textEl ? textEl.textContent : ''
      };
      AudioEngine.playShatter();
    });
    return entry;
  });

  let finished = false;
  let fastForward = false;
  let fastHoldElapsed = 0;
  let rewinding = isRewind;
  let targetP = isRewind ? 1.0 : 0;
  let smoothP = isRewind ? 1.0 : 0;

  if (isRewind) window.scrollTo(0, 0);

  function advanceByFraction(frac) {
    if (finished || fastForward || rewinding) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const nextY = Math.max(0, Math.min(maxScroll, window.scrollY + maxScroll * frac));
    window.scrollTo({ top: nextY, behavior: 'smooth' });
  }

  function onStageClick(e) {
    if (finished || fastForward || rewinding) return;
    if (e.target.closest('#hz-skip, .hz-item')) return;
    advanceByFraction(0.14);
  }

  function onKeyDown(e) {
    if (finished || fastForward || rewinding) return;
    const sl = document.querySelector('.spotlight');
    if (sl && !sl.hidden) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'Enter') {
      if (e.target === skipBtn) return;
      e.preventDefault();
      advanceByFraction(0.15);
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      advanceByFraction(0.25);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      advanceByFraction(-0.15);
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      advanceByFraction(-0.25);
    }
  }

  function finishEntrance() {
    if (finished) return;
    finished = true;
    try { sessionStorage.setItem('hz_done', '1'); } catch {}
    AudioEngine.stopAll();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKeyDown);
    stage.removeEventListener('click', onStageClick);
    // Snap runway/stage out AFTER Bento tiles are already docked cleanly (zero visual jump)
    runway.hidden = true;
    stage.hidden = true;
    window.scrollTo(0, 0);
    root.classList.remove('hz-active');
    clearHomeInline();
    window.dispatchEvent(new CustomEvent('ankur:home-entered'));
    renderer.dispose();
  }

  stage.addEventListener('click', onStageClick);
  window.addEventListener('keydown', onKeyDown);

  skipBtn?.addEventListener('click', () => {
    if (finished || fastForward || rewinding) return;
    fastForward = true;
    skipBtn.style.opacity = '0';
    skipBtn.style.pointerEvents = 'none';
  });

  function onScroll() {
    if (finished || fastForward || rewinding) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    targetP = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  const clock = new THREE.Clock();
  let prevElapsed = 0;

  function animate() {
    if (finished) return;
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const dt = Math.min(0.05, Math.max(0.001, elapsed - prevElapsed));
    prevElapsed = elapsed;
    const nowMs = performance.now();

    if (fastForward) {
      // Smooth gravity-weighted dive into Gargantua (0..0.74), crisp Phase 2 beat (0.74..0.85), smooth Home dock (0.85..1.0)
      if (smoothP < 0.74) {
        const diveFrac = Math.max(0, Math.min(1, smoothP / 0.74));
        const diveRate = 0.21 + 0.28 * Math.pow(diveFrac, 1.35);
        targetP = Math.min(0.76, Math.max(targetP, smoothP) + dt * diveRate);
        smoothP += (targetP - smoothP) * (1 - Math.exp(-7.5 * dt));
      } else if (fastHoldElapsed < 0.95 && smoothP < 0.85) {
        fastHoldElapsed += dt;
        targetP = Math.min(0.82, Math.max(targetP, smoothP) + dt * 0.035);
        smoothP += (targetP - smoothP) * (1 - Math.exp(-5.5 * dt));
      } else {
        targetP = Math.min(1.0, Math.max(smoothP, targetP) + dt * 0.34);
        smoothP += (targetP - smoothP) * (1 - Math.exp(-7.0 * dt));
      }
    } else if (rewinding) {
      // Smooth continuous reverse: Portfolio glides down (1.0->0.86) -> text fades in (0.86->0.72) -> fly out through hurricanes (0.72->0.0)
      const rate = smoothP > 0.86 ? 0.24 : smoothP > 0.72 ? 0.18 : 0.44;
      targetP = Math.max(0.0, targetP - dt * rate);
      smoothP += (targetP - smoothP) * 0.11;
      if (smoothP <= 0.01) {
        rewinding = false;
        targetP = 0;
        smoothP = 0;
        if (skipBtn) {
          skipBtn.style.opacity = '1';
          skipBtn.style.pointerEvents = 'auto';
        }
      }
    } else {
      smoothP += (targetP - smoothP) * 0.075;
    }

    const p = smoothP;
    AudioEngine.update(p, nowMs);

    // Fade out Skip cleanly before Horizon crossing so it never lingers over Home
    if (skipBtn && !fastForward && !rewinding) {
      const skipVisible = p < 0.66;
      skipBtn.style.opacity = skipVisible ? '1' : '0';
      skipBtn.style.pointerEvents = skipVisible ? 'auto' : 'none';
    }

    // Continuous Home Slide Up (0.87 -> 1.00) and Down on Rewind (1.00 -> 0.87)
    if (p >= 0.87) {
      const homeT = (p - 0.87) / 0.13;
      const easedHome = homeT * homeT * (3 - 2 * homeT);
      stage.style.opacity = String(1 - easedHome * 0.85);
      setHomeReveal(easedHome);
    } else {
      stage.style.opacity = '1';
      setHomeReveal(0);
    }

    bhUniforms.uTime.value = elapsed;
    bhUniforms.uScroll.value = p;
    const app = Math.min(1, Math.max(0, p / 0.72));
    // Wide-screen anamorphic FOV widening (0.96 -> 0.48)
    bhUniforms.uFov.value = 0.96 - Math.pow(app, 1.35) * 0.48;
    bhUniforms.uSpinBoost.value = (rewinding ? -1.4 : 1.0) * (1.0 + Math.pow(app, 1.6) * 2.8);

    // Heavy IMAX cockpit turbulence during plunge (32% -> 72%), instant zero-G stillness at 72%
    const shakeAmp = p > 0.30 && p < 0.72 ? Math.pow((p - 0.30) / 0.42, 1.65) * 0.042 : 0;
    const sx = (Math.sin(elapsed * 49.0) + Math.cos(elapsed * 79.0) * 0.75) * shakeAmp;
    const sy = (Math.cos(elapsed * 57.0) - Math.sin(elapsed * 71.0) * 0.75) * shakeAmp;
    bhUniforms.uShake.value.set(sx, sy);

    const turbPx = shakeAmp * 720;
    if (p < 0.72 && turbPx > 0.2) {
      const tx = Math.sin(elapsed * 45) * turbPx;
      const ty = Math.cos(elapsed * 53) * turbPx;
      const roll = shakeAmp * 58 * Math.sin(elapsed * 33);
      debrisStage.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${roll.toFixed(2)}deg)`;
      canvas.style.transform = `translate3d(${(tx * 0.45).toFixed(1)}px, ${(ty * 0.45).toFixed(1)}px, 0) scale(${(1 + shakeAmp * 1.4).toFixed(3)})`;
    } else {
      debrisStage.style.transform = 'none';
      canvas.style.transform = 'none';
    }

    const flash = p >= 0.62 && p < 0.72 ? Math.sin(((p - 0.62) / 0.10) * Math.PI) : 0;
    bhUniforms.uFlash.value = flash;
    bhUniforms.uOpacity.value = p < 0.72 ? 1.0 : Math.max(0.0, 1.0 - (p - 0.72) / 0.025);
    bloomPass.strength = 0.46 + app * 0.26 + flash * 1.15;
    elCue.style.opacity = p < 0.14 && !fastForward && !rewinding ? String(1 - p / 0.14) : '0';

    // Streaks (stop cleanly as the white horizon flash peaks)
    const sa = streakGeo.getAttribute('position');
    const streakFade = p < 0.62 ? 1.0 : Math.max(0, 1 - (p - 0.62) / 0.055);
    streakMat.opacity = (0.14 + Math.pow(app, 1.5) * 0.48) * streakFade;
    const ws = (1.0 + Math.pow(app, 1.8) * 5.2) * (fastForward ? 1.45 : rewinding ? -1.8 : 1.0);
    const sl = 0.8 + Math.pow(app, 1.5) * 3.8;
    for (let i = 0; i < STREAK_COUNT; i++) {
      const s = streakData[i];
      s.z -= s.speed * ws * dt;
      if (s.z < -26) s.z = 12 + Math.random() * 6;
      if (s.z > 18) s.z = -24 - Math.random() * 4;
      const ps = Math.max(0.18, (s.z + 28) / 40);
      const x = Math.cos(s.a) * s.rad * ps, y = Math.sin(s.a) * s.rad * ps;
      sa.setXYZ(i * 2, x, y, s.z); sa.setXYZ(i * 2 + 1, x, y, s.z + sl);
    }
    sa.needsUpdate = true;

    // Behind-camera arrival -> intense front-screen turbulence -> fast exponential gravity pull into Gargantua
    const w = window.innerWidth, h = window.innerHeight;
    const isMobile = w <= 640 || h > w * 1.15;
    const nf = p < 0.66 ? 1.0 : Math.max(0.0, 1.0 - (p - 0.66) / 0.06);
    const dirFlow = rewinding ? -1.4 : (fastForward ? 1.45 : 1.0);
    const baseSpeed = 0.042 + Math.pow(app, 1.4) * 0.11;
    const progSpeed = baseSpeed * (VISIBLE_SPAN / 0.30) * dirFlow;
    const SCRAMBLE_CHARS = '!@#$%^&*0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    for (const d of pool) {
      const slotAngle = isMobile ? d.mobileAngle : d.desktopAngle;
      if (d.captured) {
        const ct = (nowMs - d.captured.startMs) / 1000;
        if (ct < 0.16) {
          // Violent grab shock + burst of circling particles before exponential rip
          const e = ct / 0.16;
          const jit = (1 - e * 0.4) * 18;
          const x = d.captured.sx + Math.sin(elapsed * 85) * jit;
          const y = d.captured.sy + Math.cos(elapsed * 79) * jit;
          const z = d.captured.sz + 40 * e;
          const sc = 1.08 + Math.sin(e * Math.PI) * 0.12;
          if (nowMs - d.lastSparkAt > 35) {
            d.lastSparkAt = nowMs;
            spawnSparks(w * 0.5 + x, h * 0.5 + y, 8);
          }
          d.el.style.opacity = '1';
          d.el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${(Math.sin(elapsed * 65) * 9).toFixed(1)}deg)`;
        } else if (ct < 0.62) {
          // Exponential rip straight back into Gargantua (-1100px Z, 0 XY) with turbulence trail
          const et = (ct - 0.16) / 0.46;
          const expPull = Math.pow(et, 3.0);
          const x = d.captured.sx * (1 - expPull * 0.96) + Math.sin(elapsed * 72) * (1 - expPull) * 14;
          const y = d.captured.sy * (1 - expPull * 0.96) + Math.cos(elapsed * 68) * (1 - expPull) * 14;
          const z = (d.captured.sz + 40) * (1 - expPull) - expPull * 1120;
          const sc = Math.max(0.05, 1.08 * (1 - expPull * 0.94));

          if (d.captured.textEl) {
            const orig = d.captured.origText;
            d.captured.textEl.textContent = orig.split('').map(ch =>
              ch === ' ' ? ' ' : (Math.random() < et * 0.9 ? SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0] : ch)
            ).join('');
          }
          if (nowMs - d.lastSparkAt > 30) {
            d.lastSparkAt = nowMs;
            spawnSparks(w * 0.5 + x, h * 0.5 + y, 6);
          }
          d.el.style.opacity = et < 0.88 ? '1' : String(Math.max(0, 1 - (et - 0.88) / 0.12));
          d.el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) scale(${sc.toFixed(3)}) skewX(${(expPull * 22 * Math.sin(elapsed * 45)).toFixed(1)}deg)`;
        } else {
          if (d.captured.textEl) d.captured.textEl.textContent = d.captured.origText;
          d.captured = null;
          d.progress = 0;
        }
        continue;
      }

      d.progress += progSpeed * d.speedMul * dt;
      if (d.progress >= 1.0) d.progress -= 1.0;
      if (d.progress < 0) d.progress += 1.0;

      // Keep a calm breather gap so ~6-7 varied cards show at once with zero visual clutter
      if (d.progress >= VISIBLE_SPAN) {
        d.el.style.opacity = '0';
        d.el.style.pointerEvents = 'none';
        continue;
      }

      // Perimeter anchor aimed radially at Gargantua (left/right wings on desktop, top/bottom on mobile)
      const anchorX = isMobile
        ? Math.cos(slotAngle) * w * 0.30 * d.radBias
        : Math.cos(slotAngle) * w * 0.36 * d.radBias;
      const anchorY = isMobile
        ? Math.sin(slotAngle) * h * 0.33 * d.radBias
        : Math.sin(slotAngle) * h * 0.34 * d.radBias;

      const u = d.progress / VISIBLE_SPAN; // 0.0 -> 1.0 visible lifespan
      const baseScale = isMobile ? 0.94 : 1.02;
      let x, y, z, sc, al, turbIntensity;

      if (u < 0.34) {
        // 1) Calm entrance flow from behind viewer into clear foreground (ZERO turbulence at start!)
        const tIn = u / 0.34;
        const easeOut = 1 - Math.pow(1 - tIn, 2.4);
        const spread = 1.44 - 0.44 * easeOut;
        x = anchorX * spread;
        y = anchorY * spread;
        z = 440 - 330 * easeOut; // +440px behind -> +110px calm in front
        sc = baseScale + 0.18 * (1 - easeOut);
        al = Math.min(1, tIn / 0.24) * nf * 0.95;
        turbIntensity = 0; // completely calm & steady on entry
      } else {
        // 2) Smooth monotonic acceleration & exponentially rising turbulence approaching the horizon
        const k = (u - 0.34) / 0.66; // 0 -> 1
        const pull = Math.pow(k, 2.75); // speed & pull accelerate continuously -> exponential vanish
        const xyFrac = 1 - pull * 0.96;
        x = anchorX * xyFrac;
        y = anchorY * xyFrac;
        z = 110 - pull * 1210; // glides closer -> rockets into -1100px abyss
        sc = baseScale * Math.max(0.05, 1 - pull * 0.94);
        al = (k < 0.80 ? 1 : Math.max(0, 1 - (k - 0.80) / 0.18)) * nf * 0.96;
        turbIntensity = Math.pow(k, 2.15) * (1.45 + app * 1.15); // 0 right at handoff -> violent near core
      }

      const jitAmp = turbIntensity * (isMobile ? 8.5 : 14.0);
      if (jitAmp > 0.05) {
        x += (Math.sin(elapsed * 52 + slotAngle * 7.1) + 0.55 * Math.cos(elapsed * 89 + d.speedMul * 11)) * jitAmp;
        y += (Math.cos(elapsed * 47 + slotAngle * 5.3) - 0.55 * Math.sin(elapsed * 83 + d.speedMul * 9)) * jitAmp;
      }
      const rollDeg = d.tilt + Math.sin(elapsed * 39 + slotAngle * 4) * turbIntensity * 5.8;
      const skewDeg = turbIntensity > 0.12 ? turbIntensity * 14 * Math.sin(elapsed * 43 + slotAngle * 3) : 0;
      const stretchScale = u > 0.34 ? 1 + Math.pow((u - 0.34) / 0.66, 3.0) * 0.32 : 1;

      d.curX = x; d.curY = y; d.curZ = z;

      // Shed circling embers only once turbulence genuinely ramps up near Gargantua
      if (turbIntensity > 0.38 && al > 0.2 && nowMs - d.lastSparkAt > (isMobile ? 150 : 95)) {
        d.lastSparkAt = nowMs;
        spawnSparks(w * 0.5 + x, h * 0.5 + y, isMobile ? 2 : 4);
      }

      d.el.style.pointerEvents = al > 0.18 ? 'auto' : 'none';
      d.el.style.opacity = al.toFixed(3);
      d.el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) scale(${sc.toFixed(3)}, ${(sc * stretchScale).toFixed(3)}) rotate(${rollDeg.toFixed(1)}deg) skewX(${skewDeg.toFixed(1)}deg)`;
    }

    // Draw additive glowing Light Bars pouring inward + circling vortex particles + turbulent shed sparks
    sparksCtx.clearRect(0, 0, w, h);
    const bhFade = p < 0.62 ? 1.0 : Math.max(0, 1 - (p - 0.62) / 0.055);
    if (bhFade <= 0.005) {
      if (sparks.length) sparks.length = 0;
    } else {
    sparksCtx.save();
    sparksCtx.globalCompositeOperation = 'lighter';
    const cx = w * 0.5, cy = h * 0.5;
    const vortexScale = Math.min(w, h);
    const barReach = Math.max(w, h) * 0.72;
    const lightPower = (0.55 + Math.pow(app, 1.2) * 1.15) * bhFade;
    const barDir = rewinding ? -1.4 : (fastForward ? 1.45 : 1.0);

    // 1) Crisp glowing Light Bars accelerating straight into Gargantua
    if (lightPower > 0.02) {
      for (const b of lightBars) {
        const accel = 1.0 + Math.pow(Math.max(0.08, 1.0 - b.r / 0.86), 2.1) * 4.2;
        b.r -= b.speed * accel * (1.0 + app * 2.4) * barDir * dt;
        if (b.r < 0.09) b.r = 0.68 + Math.random() * 0.22;
        if (b.r > 0.92) b.r = 0.12;

        const barLen = b.len * (1.0 + app * 1.55 + (accel - 1) * 0.22);
        const rInner = Math.max(0.07, b.r);
        const rOuter = b.r + barLen;
        const cosA = Math.cos(b.a), sinA = Math.sin(b.a);
        const xHead = cx + cosA * barReach * rInner;
        const yHead = cy + sinA * barReach * rInner;
        const xTail = cx + cosA * barReach * rOuter;
        const yTail = cy + sinA * barReach * rOuter;

        const grad = sparksCtx.createLinearGradient(xTail, yTail, xHead, yHead);
        const headAlpha = Math.min(1, b.alpha * lightPower * Math.min(1, (rInner - 0.07) / 0.08));
        const tint = b.warm > 0.45 ? '255, 214, 150' : '255, 246, 226';
        grad.addColorStop(0, `rgba(${tint}, 0)`);
        grad.addColorStop(0.55, `rgba(${tint}, ${(headAlpha * 0.48).toFixed(2)})`);
        grad.addColorStop(1, `rgba(255, 252, 242, ${headAlpha.toFixed(2)})`);

        sparksCtx.strokeStyle = grad;
        sparksCtx.lineWidth = b.width * (1 + app * 0.5);
        sparksCtx.lineCap = 'round';
        sparksCtx.beginPath();
        sparksCtx.moveTo(xTail, yTail);
        sparksCtx.lineTo(xHead, yHead);
        sparksCtx.stroke();
      }
    }

    // 2) Continuous circling vortex dust streaks around Gargantua
    const vortexAlpha = (0.45 + app * 0.55) * bhFade;
    if (vortexAlpha > 0.02) {
      const spinMult = (1.0 + Math.pow(app, 1.3) * 3.4) * (rewinding ? -1.4 : 1.0);
      for (const pt of vortexParticles) {
        const angVel = (pt.speed / Math.max(0.16, pt.r)) * 0.42 * spinMult;
        const prevA = pt.a - angVel * Math.max(dt, 0.055), prevR = pt.r;
        pt.a += angVel * dt;
        pt.r -= pt.drift * (1 + app * 2.2) * dt;
        if (pt.r < 0.11) pt.r = 0.46 + Math.random() * 0.14;
        if (pt.r > 0.62) pt.r = 0.12;

        const tiltY = 0.74;
        const px0 = cx + Math.cos(prevA) * vortexScale * prevR;
        const py0 = cy + Math.sin(prevA) * vortexScale * prevR * tiltY;
        const px1 = cx + Math.cos(pt.a) * vortexScale * pt.r;
        const py1 = cy + Math.sin(pt.a) * vortexScale * pt.r * tiltY;
        const aVis = pt.alpha * vortexAlpha * Math.min(1, (pt.r - 0.10) / 0.08);
        sparksCtx.strokeStyle = pt.warmth > 0.35
          ? `rgba(255, 212, 148, ${aVis.toFixed(2)})`
          : `rgba(255, 245, 224, ${aVis.toFixed(2)})`;
        sparksCtx.lineWidth = pt.size;
        sparksCtx.beginPath();
        sparksCtx.moveTo(px0, py0);
        sparksCtx.lineTo(px1, py1);
        sparksCtx.stroke();
      }
    }

    // 3) Turbulent card-shed sparks whipping inward
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      const dx = cx - sp.x, dy = cy - sp.y;
      const dist = Math.max(24, Math.hypot(dx, dy));
      const pullForce = 680 * (1 + app * 2.3) / Math.max(0.35, dist / 180);
      sp.vx += (dx / dist) * pullForce * dt + (-dy / dist) * 210 * dt;
      sp.vy += (dy / dist) * pullForce * dt + (dx / dist) * 210 * dt;
      sp.vx *= 0.985;
      sp.vy *= 0.985;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= dt * 1.45;
      if (sp.life <= 0 || dist < 38) { sparks.splice(i, 1); continue; }
      sparksCtx.fillStyle = `rgba(255, 232, 188, ${(sp.life * vortexAlpha).toFixed(2)})`;
      sparksCtx.beginPath();
      sparksCtx.arc(sp.x, sp.y, sp.size * Math.max(0.3, sp.life), 0, Math.PI * 2);
      sparksCtx.fill();
    }
    sparksCtx.restore();
    }

    // "Everything loud gets left behind." clearly visible across 0.72 -> 0.88 (both forward & rewind)
    if (p >= 0.72 && p <= 0.88) {
      const fi = Math.min(1, (p - 0.72) / 0.03);
      const fo = Math.min(1, (0.88 - p) / 0.03);
      elMsg.style.opacity = String(Math.max(0, Math.min(fi, fo)));
    } else {
      elMsg.style.opacity = '0';
    }

    if (!rewinding && p >= 0.995) {
      finishEntrance();
      return;
    }

    composer.render();
  }
  animate();
}
