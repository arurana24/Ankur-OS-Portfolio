// ==========================================================
// music-persist.js — Crack-free cross-page YouTube Music playback across About, Writing, Projects, and Newsletter
// ==========================================================

(function () {
  const MUSIC_KEY = 'ankur_music_state';

  function loadState() {
    try {
      const raw = sessionStorage.getItem(MUSIC_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function saveState(state) {
    try { sessionStorage.setItem(MUSIC_KEY, JSON.stringify(state)); } catch {}
  }

  const state = loadState();
  if (!state || !state.playing || !state.url) return;

  const elapsed = state.updatedAt ? Math.max(0, (Date.now() - state.updatedAt) / 1000) : 0;
  const targetTime = Math.max(0, ((state.currentTime || 0) + elapsed) % 29.5);

  const audio = new Audio();
  audio.preload = 'auto';
  audio.loop = true;
  audio.volume = 0; // fade in smoothly to prevent crack/pop
  window.__ankurActiveAudio = audio;

  let isPlaying = true;
  let lastSave = 0;
  let toggleBtn = null;

  function fadeIn() {
    let v = 0;
    const timer = setInterval(() => {
      v = Math.min(1, v + 0.16);
      audio.volume = v;
      if (v >= 1) clearInterval(timer);
    }, 20);
  }

  function syncUI() {
    if (!toggleBtn) return;
    toggleBtn.textContent = isPlaying ? 'Pause' : 'Play';
    toggleBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
  }

  async function startAudio() {
    let src = state.url;
    try {
      if ('caches' in window) {
        const cache = await caches.open('ankur-audio-v1');
        const hit = await cache.match(state.url);
        if (hit) {
          const blob = await hit.blob();
          src = URL.createObjectURL(blob);
        } else {
          cache.add(state.url).catch(() => {});
        }
      }
    } catch {}

    audio.src = src;

    const beginAtTarget = () => {
      if (targetTime > 0.15 && targetTime < (audio.duration || 30)) {
        try { audio.currentTime = targetTime; } catch {}
      }
      audio.play().then(() => {
        isPlaying = true;
        fadeIn();
        syncUI();
      }).catch(() => {
        isPlaying = false;
        audio.volume = 1;
        syncUI();
        const resume = () => {
          audio.play().then(() => {
            isPlaying = true;
            fadeIn();
            syncUI();
          }).catch(() => {});
        };
        window.addEventListener('pointerdown', resume, { once: true });
      });
    };

    if (audio.readyState >= 1) {
      beginAtTarget();
    } else {
      audio.addEventListener('loadedmetadata', beginAtTarget, { once: true });
    }
  }

  startAudio();

  audio.addEventListener('timeupdate', () => {
    const now = Date.now();
    if (isPlaying && now - lastSave > 400) {
      lastSave = now;
      saveState({ ...state, playing: true, currentTime: audio.currentTime || 0, updatedAt: Date.now() });
    }
  });

  window.addEventListener('pagehide', () => {
    if (isPlaying) {
      saveState({ ...state, playing: true, currentTime: audio.currentTime || 0, updatedAt: Date.now() });
    }
  });

  function mountPill() {
    if (!document.body) return;
    const pill = document.createElement('div');
    pill.style.cssText = [
      'position:fixed',
      'right:18px',
      'bottom:18px',
      'z-index:85',
      'display:inline-flex',
      'align-items:center',
      'gap:10px',
      'max-width:min(280px, calc(100vw - 36px))',
      'padding:8px 12px',
      'border-radius:999px',
      'border:1px solid var(--line, rgba(128,128,128,0.22))',
      'background:var(--glass, rgba(255,255,255,0.72))',
      'backdrop-filter:blur(22px) saturate(180%)',
      '-webkit-backdrop-filter:blur(22px) saturate(180%)',
      'box-shadow:0 10px 28px -8px rgba(0,0,0,0.25)',
      'color:var(--text, #111)',
      'font:500 12.5px/1.2 var(--font-system, system-ui)'
    ].join(';');

    pill.innerHTML =
      '<span style="width:8px;height:8px;border-radius:50%;background:#ff2d2d;flex-shrink:0;"></span>' +
      '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;"></span>' +
      '<button type="button" aria-label="Pause music" style="border:0;color:inherit;font:700 11px/1 var(--font-system,system-ui);padding:4px 8px;border-radius:999px;cursor:pointer;background:var(--card, rgba(128,128,128,0.14));">Pause</button>';

    pill.children[1].textContent = state.title || 'Playing';
    toggleBtn = pill.children[2];
    syncUI();

    toggleBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (isPlaying) {
        isPlaying = false;
        audio.pause();
        saveState({ ...state, playing: false, currentTime: audio.currentTime || 0, updatedAt: Date.now() });
      } else {
        isPlaying = true;
        audio.volume = 1;
        audio.play().catch(() => {});
        saveState({ ...state, playing: true, currentTime: audio.currentTime || 0, updatedAt: Date.now() });
      }
      syncUI();
    });

    document.body.appendChild(pill);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPill);
  } else {
    mountPill();
  }
})();
