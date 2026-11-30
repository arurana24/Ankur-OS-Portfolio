// ==========================================================
// playlists.js — YouTube Music tile: instant HTML5 audio playback + cross-page persistence
// ==========================================================

import { getPortfolioData } from './data-store.js';

const PLAYLIST_NAME = getPortfolioData().widgets?.music?.playlistName || 'FOCUSED';
const MUSIC_KEY = 'ankur_music_state';

  function saveState(state) {
    try { sessionStorage.setItem(MUSIC_KEY, JSON.stringify(state)); } catch {}
  }

  function loadState() {
    try {
      const raw = sessionStorage.getItem(MUSIC_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function init() {
    const tiles = document.querySelectorAll('.tile--spotify');
    tiles.forEach(setUp);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  async function fetchPreviewUrl(title, artist) {
    const cleanedTitle = title
      .replace(/^Einaudi:\s*/i, '')
      .replace(/\s*\([^)]*\)/g, '')
      .trim();
    const queries = [`${title} ${artist}`, `${cleanedTitle} ${artist}`];

    for (const q of queries) {
      try {
        const res = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=3`
        );
        if (!res.ok) continue;
        const data = await res.json();
        const match = (data.results || []).find(r => r.previewUrl);
        if (match && match.previewUrl) return match.previewUrl;
      } catch {}
    }
    return '';
  }

  function setUp(tile) {
    const rows = Array.from(tile.querySelectorAll('.sp-row'));
    const hero = tile.querySelector('.sp-hero');
    const cover = hero?.querySelector('.sp-cover');
    const titleEl = hero?.querySelector('.sp-title');
    const artistEl = hero?.querySelector('.sp-artist');
    const metaEl = hero?.querySelector('.sp-detail');
    const playBtn = hero?.querySelector('.sp-play');
    const player = tile.querySelector('.sp-player');
    const playerCover = player?.querySelector('.sp-player-cover');
    const playerTitle = player?.querySelector('.sp-player-title');
    const playerArtist = player?.querySelector('.sp-player-artist');
    const playerPlayBtn = player?.querySelector('.sp-player-play');
    const prevBtn = player?.querySelector('.sp-skip[aria-label="Previous"]');
    const nextBtn = player?.querySelector('.sp-skip[aria-label="Next"]');
    const progressBar = player?.querySelector('.sp-progress span');
    const glow = tile.querySelector('.sp-glow');

    const audio = new Audio();
    audio.preload = 'auto';
    window.__ankurActiveAudio = audio;

    let activeIndex = 0;
    let isPlaying = false;
    let simTimer = null;
    let simProgress = 0.04;
    let lastSave = 0;
    const previewCache = new Map();

    rows.forEach((row, idx) => {
      const t = row.querySelector('.sp-name-title')?.textContent?.trim() || '';
      const a = row.querySelector('.sp-name small')?.textContent?.trim() || '';
      const promise = fetchPreviewUrl(t, a).then(url => {
        if (url) previewCache.set(idx, url);
        return url;
      });
      previewCache.set(`p_${idx}`, promise);
    });

    function persist(playing, timeOverride) {
      const url = previewCache.get(activeIndex) || audio.src || '';
      saveState({
        playing: !!playing,
        index: activeIndex,
        url,
        title: titleEl?.textContent?.trim() || '',
        artist: artistEl?.textContent?.trim() || '',
        currentTime: typeof timeOverride === 'number' ? timeOverride : (audio.currentTime || 0),
        updatedAt: Date.now()
      });
    }

    function setProgress(pct) {
      if (progressBar) {
        progressBar.style.transform = `scaleX(${Math.max(0.04, Math.min(1, pct))})`;
      }
    }

    function stopSim() {
      if (simTimer) {
        clearInterval(simTimer);
        simTimer = null;
      }
    }

    function startSim() {
      stopSim();
      simTimer = setInterval(() => {
        simProgress += 0.004;
        if (simProgress >= 0.98) simProgress = 0.04;
        setProgress(simProgress);
      }, 120);
    }

    function syncPlayButtons() {
      tile.classList.toggle('is-paused', !isPlaying);
      if (playerPlayBtn) {
        playerPlayBtn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
      }
      if (playBtn) {
        const svg = playBtn.querySelector('svg');
        if (svg) {
          svg.innerHTML = isPlaying
            ? '<path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z" fill="currentColor"/>'
            : '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>';
        }
        const trackTitle = titleEl?.textContent || 'track';
        playBtn.setAttribute('aria-label', isPlaying ? `Pause ${trackTitle}` : `Play ${trackTitle}`);
      }
    }

    function pauseTrack() {
      isPlaying = false;
      audio.pause();
      stopSim();
      syncPlayButtons();
      persist(false);
    }

    async function playTrack(seekSeconds = 0) {
      const targetIndex = activeIndex;
      isPlaying = true;
      syncPlayButtons();

      let url = previewCache.get(targetIndex);
      if (!url) {
        const pending = previewCache.get(`p_${targetIndex}`);
        if (pending) url = await pending;
      }

      if (!isPlaying || activeIndex !== targetIndex) return;

      if (url) {
        stopSim();
        // Warm local CacheStorage so switching to About/Writing/Projects/Newsletter resumes in <2ms
        try {
          if ('caches' in window) {
            caches.open('ankur-audio-v1').then(c => c.add(url).catch(() => {})).catch(() => {});
          }
        } catch {}
        if (audio.src !== url) {
          audio.src = url;
        }
        if (seekSeconds > 0.2) {
          try { audio.currentTime = seekSeconds; } catch {}
        }
        persist(true, seekSeconds);
        try {
          await audio.play();
        } catch {
          startSim();
        }
      } else {
        startSim();
      }
    }

    function showTrack(row, index, shouldPlay = false, seekSeconds = 0) {
      activeIndex = typeof index === 'number' ? index : rows.indexOf(row);
      rows.forEach(r => {
        const active = r === row;
        r.classList.toggle('is-active', active);
        r.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      const color = row.dataset.color;
      const detail = row.dataset.detail;
      const url = row.dataset.url;
      const trackTitle = row.querySelector('.sp-name-title')?.textContent || '';
      const trackArtist = row.querySelector('.sp-name small')?.textContent || '';
      const coverSrc = row.querySelector('img')?.src;

      if (cover && coverSrc) cover.src = coverSrc;
      if (titleEl) titleEl.textContent = trackTitle;
      if (artistEl) artistEl.textContent = trackArtist;
      if (metaEl) metaEl.textContent = detail;
      if (playBtn && url) playBtn.href = url;

      if (glow && color) glow.style.backgroundColor = color;

      if (playerCover && coverSrc) playerCover.src = coverSrc;
      if (playerTitle) playerTitle.textContent = trackTitle;
      if (playerArtist) playerArtist.textContent = `${trackArtist} \u00b7 ${PLAYLIST_NAME}`;

      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      simProgress = 0.04;
      setProgress(0.04);

      if (shouldPlay) {
        playTrack(seekSeconds);
      } else {
        pauseTrack();
      }
    }

    function togglePlay() {
      if (isPlaying) pauseTrack();
      else playTrack();
    }

    audio.addEventListener('timeupdate', () => {
      if (audio.duration > 0) {
        setProgress(audio.currentTime / audio.duration);
      }
      const now = Date.now();
      if (isPlaying && now - lastSave > 450) {
        lastSave = now;
        persist(true);
      }
    });

    audio.addEventListener('ended', () => {
      if (!rows.length) return;
      const nextIdx = (activeIndex + 1) % rows.length;
      showTrack(rows[nextIdx], nextIdx, true);
    });

    window.addEventListener('pagehide', () => {
      if (isPlaying) persist(true);
    });

    playerPlayBtn?.addEventListener('click', e => {
      e.preventDefault();
      togglePlay();
    });

    playBtn?.addEventListener('click', e => {
      e.preventDefault();
      togglePlay();
    });

    prevBtn?.addEventListener('click', e => {
      e.preventDefault();
      if (!rows.length) return;
      const nextIdx = (activeIndex - 1 + rows.length) % rows.length;
      showTrack(rows[nextIdx], nextIdx, isPlaying);
    });

    nextBtn?.addEventListener('click', e => {
      e.preventDefault();
      if (!rows.length) return;
      const nextIdx = (activeIndex + 1) % rows.length;
      showTrack(rows[nextIdx], nextIdx, isPlaying);
    });

    rows.forEach((row, index) => {
      row.addEventListener('click', () => showTrack(row, index, true));
      row.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showTrack(row, index, true);
        }
      });
    });

    // Restore playback if returning from another tab while music was playing
    const saved = loadState();
    if (saved && saved.playing && typeof saved.index === 'number' && rows[saved.index]) {
      if (saved.url) previewCache.set(saved.index, saved.url);
      showTrack(rows[saved.index], saved.index, true, saved.currentTime || 0);
    } else if (rows.length) {
      showTrack(rows[0], 0, false);
    }
  }
