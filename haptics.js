// ==========================================================
// haptics.js — Apple-like haptic feedback and sound system
// ==========================================================

// Audio context (created on first user interaction)
let audioCtx = null;
let hapticsEnabled = true;
let soundEnabled = true;

// Initialize audio context on first user interaction
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Play a subtle click sound (like iOS/UIKit)
function playClickSound(type = 'light') {
  if (!soundEnabled || !audioCtx) return;
  
  const ctx = audioCtx;
  const now = ctx.currentTime;
  
  let osc, gain, freq, duration, gainVal;
  
  switch (type) {
    case 'light':
      freq = 1200; duration = 0.015; gainVal = 0.03;
      break;
    case 'medium':
      freq = 800; duration = 0.025; gainVal = 0.05;
      break;
    case 'heavy':
      freq = 500; duration = 0.04; gainVal = 0.07;
      break;
    case 'selection':
      freq = 1500; duration = 0.01; gainVal = 0.02;
      break;
    case 'success':
      freq = 880; duration = 0.08; gainVal = 0.05;
      break;
    case 'error':
      freq = 300; duration = 0.12; gainVal = 0.06;
      break;
    default:
      freq = 1200; duration = 0.015; gainVal = 0.03;
  }
  
  osc = ctx.createOscillator();
  gain = ctx.createGain();
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + duration);
  
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(gainVal, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);
}

// Trigger haptic vibration (using Vibration API)
function vibrate(pattern = 'light') {
  if (!hapticsEnabled || !navigator.vibrate) return;
  
  const patterns = {
    light: [10],
    medium: [15],
    heavy: [25],
    selection: [5],
    success: [10, 50, 10],
    error: [50, 50, 50, 50, 50]
  };
  
  try {
    navigator.vibrate(patterns[pattern] || patterns.light);
  } catch (e) {
    // Ignore errors (e.g., iOS Safari doesn't support)
  }
}

// Combined haptic + sound feedback
function feedback(type = 'light') {
  initAudio();
  vibrate(type);
  playClickSound(type);
}

// Public API
export const Haptics = {
  // Enable/disable
  setEnabled(enabled) { hapticsEnabled = enabled; },
  setSoundEnabled(enabled) { soundEnabled = enabled; },
  
  // Trigger feedback
  light: () => feedback('light'),
  medium: () => feedback('medium'),
  heavy: () => feedback('heavy'),
  selection: () => feedback('selection'),
  success: () => feedback('success'),
  error: () => feedback('error'),
  
  // Raw methods
  click: () => feedback('light'),
  tap: () => feedback('light'),
  press: () => feedback('medium'),
  release: () => feedback('light'),
  toggle: () => feedback('selection'),
  notify: (type) => feedback(type),
  
  // Initialize (call on first user interaction)
  init() {
    document.addEventListener('click', initAudio, { once: true, passive: true });
    document.addEventListener('keydown', initAudio, { once: true, passive: true });
    document.addEventListener('touchstart', initAudio, { once: true, passive: true });
  }
};

// Auto-initialize on first interaction
Haptics.init();

// Global click handler for automatic feedback on interactive elements
document.addEventListener('click', (e) => {
  const target = e.target.closest('button, a, [role="button"], input[type="button"], input[type="submit"], .tile, .nav-link, .theme-toggle, .nav-search, .ra-edit, .ra-done, .ra-reset, .filters button, .sw-app, .sp-row, .sp-play, .sp-player-play, .sp-skip, .ch-slot, .ch-day, .ct-action, .ct-copy, .ml-subscribe, .ml-row, .si-get, .pb-launch, .ph-next, .ph-info-button, .kc-key, .ff-tool, .ff-expand, .ff-swatch, .ff-ctx-btn, .ff-btn');
  
  if (target) {
    // Don't trigger on navigation links that go to other pages
    const isNavLink = target.matches('a[href^="/"]');
    const isExternalLink = target.matches('a[target="_blank"]');
    
    if (target.tagName === 'BUTTON' || target.role === 'button') {
      Haptics.click();
    } else if (target.tagName === 'A' && !isNavLink && !isExternalLink) {
      Haptics.click();
    } else if (target.classList.contains('tile') && !target.tagName === 'A') {
      Haptics.tap();
    }
  }
}, { passive: true });

// Keyboard feedback
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    const target = document.activeElement;
    if (target && target.matches('button, [role="button"], a, .tile, .kc-key')) {
      Haptics.click();
    }
  }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const target = document.activeElement;
    if (target && target.matches('.filters button, .nav-link, .sw-app, .sp-row, .ch-day, .ff-tool')) {
      Haptics.selection();
    }
  }
}, { passive: true });