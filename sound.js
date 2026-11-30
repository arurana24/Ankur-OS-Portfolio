// sound.js — Apple-style UI sounds across every page (unlock, notifications, nav tabs, theme switch)

import { getPortfolioData, resolveAsset } from './data-store.js';

let _audioCtx = null;

export function unlockAudio() {
  try {
    if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (_audioCtx.state === 'suspended') _audioCtx.resume();
    return _audioCtx;
  } catch {
    return null;
  }
}

export function readyAudio() {
  return _audioCtx?.state === 'running' ? _audioCtx : null;
}

export function noiseBuffer(ctx, duration, channels = 1) {
  const buffer = ctx.createBuffer(channels, ctx.sampleRate * duration, ctx.sampleRate);
  for (let c = 0; c < channels; c++) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function tones(notes, volume) {
  const ctx = unlockAudio();
  if (!ctx) return;
  const playNow = () => {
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
      fade.gain.exponentialRampToValueAtTime(1, start + 0.015);
      fade.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
      tone.connect(fade).connect(out);
      tone.start(start);
      tone.stop(start + 0.42);
    }
  };
  if (ctx.state === 'suspended') {
    ctx.resume().then(playNow).catch(() => {});
  } else {
    playNow();
  }
}

let tickNoise = null;
export function keyClick(deep = false) {
  const ctx = readyAudio() || unlockAudio();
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
  volume.gain.value = deep ? 0.24 : 0.18;
  noise.connect(filter).connect(volume).connect(ctx.destination);
  noise.start(now);
}

// Apple-style crisp glass notification chime
export function playNotifSound() {
  tones([[987.77, 0], [1318.51, 0.08], [1567.98, 0.16]], 0.18);
}
window.__ankurPlayNotif = playNotifSound;

// Unlock audio on first user interaction anywhere on the page
['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(evt => {
  window.addEventListener(evt, unlockAudio, { once: true, passive: true });
});

// Day / Night toggle chime on every page
document.addEventListener('click', e => {
  const toggle = e.target.closest?.('.theme-toggle');
  if (toggle) {
    const isCurrentlyDark = document.documentElement.dataset.theme === 'dark';
    if (isCurrentlyDark) tones([[523.25, 0], [783.99, 0.05]], 0.14);
    else tones([[659.25, 0], [493.88, 0.05]], 0.14);
    return;
  }

  // Nav tab switch sound + smooth audio fade-out before navigating
  const navLink = e.target.closest?.('.nav-link');
  if (navLink && navLink.href && !navLink.classList.contains('is-active')) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    keyClick(false);
    tones([[587.33, 0], [783.99, 0.03]], 0.09);

    // Fade out active music smoothly to prevent digital crack/pop on page unload
    const activeAudio = window.__ankurActiveAudio;
    if (activeAudio && !activeAudio.paused) {
      let v = activeAudio.volume;
      const step = setInterval(() => {
        v = Math.max(0, v - 0.25);
        activeAudio.volume = v;
        if (v <= 0) clearInterval(step);
      }, 15);
    }

    const dest = navLink.href;
    setTimeout(() => { window.location.href = dest; }, 95);
  }
}, true);

// ==========================================================
// Site-wide Apple-style contextual notifications
// ==========================================================
(function initNotifications() {
  const ROOT = new URL('./', import.meta.url);
  const rootHref = (rel) => new URL(rel, ROOT).href;
  const NOTIFS = getPortfolioData().notifications || {};
  const LINKEDIN_URL = NOTIFS.linkedInUrl || 'https://www.linkedin.com/in/ankur-dhatwalia/';
  const COOLDOWN_MS = 14000;
  const LAST_AT_KEY = 'ankur_notif_last_at';
  const VISITED_KEY = 'ankur_visited_pages';

  function getSection() {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('/about')) return 'about';
    if (p.includes('/projects')) return 'projects';
    if (p.includes('/writing')) return 'writing';
    if (p.includes('/newsletter')) return 'newsletter';
    return 'home';
  }

  const section = getSection();
  let loadedAt = Date.now();

  let visitedCount = 1;
  try {
    const visited = JSON.parse(sessionStorage.getItem(VISITED_KEY) || '[]');
    if (!visited.includes(section)) {
      visited.push(section);
      sessionStorage.setItem(VISITED_KEY, JSON.stringify(visited));
    }
    visitedCount = visited.length;
  } catch {}

  function ensureBanner() {
    let el = document.getElementById('ankur-notif');
    if (!el) {
      el = document.createElement('div');
      el.className = 'ankur-notif';
      el.id = 'ankur-notif';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.hidden = true;
      el.innerHTML =
        '<button type="button" class="ankur-notif-body" aria-label="Notification">' +
          '<img class="ankur-notif-icon" src="' + resolveAsset(NOTIFS.avatarImg || 'assets/avatar/photo.jpg?v=3') + '" alt="" width="38" height="38">' +
          '<div class="ankur-notif-copy">' +
            '<div class="ankur-notif-head">' +
              '<span class="ankur-notif-app">Ankur</span>' +
              '<span class="ankur-notif-time">now</span>' +
            '</div>' +
            '<p class="ankur-notif-title"></p>' +
            '<p class="ankur-notif-text"></p>' +
          '</div>' +
        '</button>' +
        '<button type="button" class="ankur-notif-close" aria-label="Dismiss notification">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>' +
        '</button>';
      document.body.appendChild(el);
    }
    return el;
  }

  let hideTimer = null;
  let activeAction = null;
  let isShowing = false;
  let suppressClickUntil = 0;

  function dismiss(dir) {
    const el = document.getElementById('ankur-notif');
    if (!el || el.hidden) return;
    clearTimeout(hideTimer);
    el.classList.remove('is-visible', 'is-dragging');
    el.style.opacity = '';
    if (dir === 'left' || dir === 'right') {
      el.style.setProperty('--notif-swipe-x', dir === 'left' ? '-130%' : '130%');
    } else {
      el.style.setProperty('--notif-swipe-x', '0px');
    }
    el.classList.add('is-leaving');
    setTimeout(() => {
      el.hidden = true;
      el.classList.remove('is-leaving');
      el.style.setProperty('--notif-swipe-x', '0px');
      isShowing = false;
    }, 280);
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(dismiss, 7500);
  }

  function bindBanner(el) {
    if (el.dataset.bound === '1') return;
    el.dataset.bound = '1';
    el.querySelector('.ankur-notif-close')?.addEventListener('click', () => dismiss());
    el.addEventListener('mouseenter', () => clearTimeout(hideTimer));
    el.addEventListener('mouseleave', () => {
      if (isShowing && !el.hidden) scheduleHide();
    });

    // Swipe left or right on phone and tablet to dismiss
    let activeId = null;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let dx = 0;
    let swiping = false;

    el.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest?.('.ankur-notif-close')) return;
      activeId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      startTime = performance.now();
      dx = 0;
      swiping = false;
    });

    el.addEventListener('pointermove', e => {
      if (activeId === null || e.pointerId !== activeId) return;
      const mx = e.clientX - startX;
      const my = e.clientY - startY;
      if (!swiping) {
        if (Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my) * 1.1) {
          swiping = true;
          el.classList.add('is-dragging');
          clearTimeout(hideTimer);
          try { el.setPointerCapture(e.pointerId); } catch {}
        } else if (Math.abs(my) > 12) {
          activeId = null;
          return;
        } else {
          return;
        }
      }
      dx = mx;
      el.style.setProperty('--notif-swipe-x', `${dx.toFixed(1)}px`);
      el.style.opacity = String(Math.max(0.25, 1 - Math.abs(dx) / 220));
    });

    const endSwipe = e => {
      if (activeId === null || e.pointerId !== activeId) return;
      const wasSwiping = swiping;
      const deltaX = dx;
      const dt = Math.max(1, performance.now() - startTime);
      activeId = null;
      swiping = false;
      el.classList.remove('is-dragging');
      try { if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId); } catch {}
      if (!wasSwiping) return;
      suppressClickUntil = performance.now() + 300;
      const velocity = Math.abs(deltaX) / dt;
      if (Math.abs(deltaX) > 64 || (velocity > 0.35 && Math.abs(deltaX) > 24)) {
        dismiss(deltaX < 0 ? 'left' : 'right');
      } else {
        el.style.setProperty('--notif-swipe-x', '0px');
        el.style.opacity = '';
        scheduleHide();
      }
    };

    el.addEventListener('pointerup', endSwipe);
    el.addEventListener('pointercancel', endSwipe);

    el.querySelector('.ankur-notif-body')?.addEventListener('click', e => {
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        return;
      }
      const fn = activeAction;
      dismiss();
      if (typeof fn === 'function') fn();
    });
  }

  function hasShown(id) {
    try { return sessionStorage.getItem('ankur_notif_' + id) === '1'; } catch { return false; }
  }

  function canShowNow(id) {
    if (isShowing || hasShown(id)) return false;
    try {
      const last = Number(sessionStorage.getItem(LAST_AT_KEY) || 0);
      if (Date.now() - last < COOLDOWN_MS) return false;
    } catch {}
    return true;
  }

  function showNotif({ id, app, title, text, ariaLabel, onClick }) {
    if (!canShowNow(id)) return false;
    const el = ensureBanner();
    bindBanner(el);

    try {
      sessionStorage.setItem('ankur_notif_' + id, '1');
      sessionStorage.setItem(LAST_AT_KEY, String(Date.now()));
    } catch {}

    el.querySelector('.ankur-notif-app').textContent = app;
    el.querySelector('.ankur-notif-title').textContent = title;
    el.querySelector('.ankur-notif-text').textContent = text;
    el.querySelector('.ankur-notif-body').setAttribute('aria-label', ariaLabel || title);
    activeAction = onClick || null;

    isShowing = true;
    el.hidden = false;
    el.style.opacity = '';
    el.style.setProperty('--notif-swipe-x', '0px');
    el.classList.remove('is-leaving', 'is-dragging');
    requestAnimationFrame(() => el.classList.add('is-visible'));
    playNotifSound();
    scheduleHide();
    return true;
  }

  // Interaction counters
  let scrollMoves = 0;
  let lastScrollY = window.scrollY;
  let hasInteracted = false;
  let avatarSwitches = 0;
  let thoughtClicks = 0;

  const markInteract = () => { hasInteracted = true; };
  window.addEventListener('pointerdown', markInteract, { passive: true });
  window.addEventListener('keydown', markInteract, { passive: true });

  document.addEventListener('click', (e) => {
    if (e.target.closest?.('#switcher-btn')) {
      avatarSwitches++;
      if (section === 'home' && avatarSwitches >= 2) {
        setTimeout(() => {
          showNotif({
            id: 'about_nudge',
            app: NOTIFS.aboutNudge?.app || 'About',
            title: NOTIFS.aboutNudge?.title || 'Ankur Dhatwalia',
            text: NOTIFS.aboutNudge?.text || 'Wait, there\u2019s an actual story behind the pixels. Read the 60-second version \u2192',
            ariaLabel: 'Read About Ankur',
            onClick: () => { window.location.href = rootHref('about/'); }
          });
        }, 900);
      }
    }

    if (e.target.closest?.('.intro-thought')) {
      thoughtClicks++;
      if (section === 'home' && thoughtClicks >= 2) {
        setTimeout(() => {
          showNotif({
            id: 'writing_nudge',
            app: NOTIFS.writingNudge?.app || 'Writing',
            title: NOTIFS.writingNudge?.title || 'Field Notes',
            text: NOTIFS.writingNudge?.text || 'Liked that thought? I write longer breakdowns on creator ops & systems \u2192',
            ariaLabel: 'Open Writing',
            onClick: () => { window.location.href = rootHref('writing/'); }
          });
        }, 900);
      }
    }

    if (e.target.closest?.('.theme-toggle')) {
      setTimeout(checkVibe, 450);
    }
  });

  function checkVibe() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const audio = window.__ankurActiveAudio;
    const isPlaying = !!(audio && !audio.paused && audio.currentTime > 0);
    if (isDark && isPlaying) {
      showNotif({
        id: 'vibe_check',
        app: NOTIFS.vibeCheck?.app || 'Now Playing',
        title: NOTIFS.vibeCheck?.title || 'Vibe Check',
        text: NOTIFS.vibeCheck?.text || 'Night mode + music on. Peak late-night browsing energy.',
        ariaLabel: 'Vibe check notification',
        onClick: () => {
          const musicTile = document.querySelector('.tile--spotify');
          if (musicTile) musicTile.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }
  }

  function isEntranceActive() {
    const hz = document.getElementById('hz-stage');
    return !!(hz && !hz.hidden);
  }

  window.addEventListener('ankur:home-entered', () => {
    loadedAt = Date.now();
    scrollMoves = 0;
    lastScrollY = window.scrollY;
  });

  function evaluateState() {
    if (isEntranceActive()) return;
    const elapsed = Date.now() - loadedAt;
    const y = window.scrollY;
    const nearBottom = y + window.innerHeight >= document.documentElement.scrollHeight - 220;

    checkVibe();

    // 1. Home scroll -> YouTube Music player (waits for 3+ scrolls, depth > 750px, >12s)
    if (section === 'home' && scrollMoves >= 3 && y > 750 && elapsed > 12000) {
      if (showNotif({
        id: 'scroll_music',
        app: NOTIFS.scrollMusic?.app || 'Ankur',
        title: NOTIFS.scrollMusic?.title || 'Still scrolling?',
        text: NOTIFS.scrollMusic?.text || 'Go try the YouTube Music player \u2014 yes, it actually plays music.',
        ariaLabel: 'Jump to YouTube Music player',
        onClick: () => {
          const musicTile = document.querySelector('.tile--spotify');
          if (musicTile) musicTile.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      })) return;
    }

    // 2. LinkedIn nudge (2+ tabs visited after 14s, or near bottom Contact tile on Home after 16s)
    if ((visitedCount >= 2 && elapsed > 14000) || (section === 'home' && nearBottom && elapsed > 16000)) {
      if (showNotif({
        id: 'linkedin_nudge',
        app: NOTIFS.linkedinNudge?.app || 'LinkedIn',
        title: NOTIFS.linkedinNudge?.title || 'Let\u2019s Connect',
        text: NOTIFS.linkedinNudge?.text || 'Always down to talk product, creator tech, or random ideas. Say hi on LinkedIn \u2192',
        ariaLabel: 'Connect on LinkedIn',
        onClick: () => { window.open(LINKEDIN_URL, '_blank', 'noopener'); }
      })) return;
    }

    // 3. Projects nudge (Home deeper scroll / linger, or About linger)
    if ((section === 'home' && ((y > 1100 && elapsed > 15000) || elapsed > 26000)) ||
        (section === 'about' && elapsed > 18000)) {
      if (showNotif({
        id: 'projects_nudge',
        app: NOTIFS.projectsNudge?.app || 'Projects',
        title: NOTIFS.projectsNudge?.title || 'Marqueting Ventures',
        text: NOTIFS.projectsNudge?.text || 'Curious what I actually ship? 4 creator-tech builds waiting in Projects \u2192',
        ariaLabel: 'Open Projects',
        onClick: () => { window.location.href = rootHref('projects/'); }
      })) return;
    }

    // 4. Writing nudge (Projects or About linger)
    if ((section === 'projects' && elapsed > 22000) || (section === 'about' && elapsed > 28000)) {
      if (showNotif({
        id: 'writing_nudge',
        app: NOTIFS.writingNudge?.app || 'Writing',
        title: NOTIFS.writingNudge?.title || 'Field Notes',
        text: NOTIFS.writingNudge?.text || 'Liked that thought? I write longer breakdowns on creator ops & systems \u2192',
        ariaLabel: 'Open Writing',
        onClick: () => { window.location.href = rootHref('writing/'); }
      })) return;
    }

    // 5. About nudge (Home linger near top after interacting)
    if (section === 'home' && hasInteracted && y < 500 && elapsed > 18000) {
      showNotif({
        id: 'about_nudge',
        app: NOTIFS.aboutNudge?.app || 'About',
        title: NOTIFS.aboutNudge?.title || 'Ankur Dhatwalia',
        text: NOTIFS.aboutNudge?.text || 'Wait, there\u2019s an actual story behind the pixels. Read the 60-second version \u2192',
        ariaLabel: 'Read About Ankur',
        onClick: () => { window.location.href = rootHref('about/'); }
      });
    }
  }

  window.addEventListener('scroll', () => {
    if (isEntranceActive()) return;
    const y = window.scrollY;
    if (Math.abs(y - lastScrollY) > 120) {
      scrollMoves++;
      lastScrollY = y;
    }
    evaluateState();
  }, { passive: true });

  setInterval(evaluateState, 4000);
})();
