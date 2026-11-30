// ==========================================================
// utils.js — small shared helpers used by the other scripts
// ==========================================================

// LocalStorage helpers that never throw (private browsing, Safari iframe, etc.)
export function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

/* ---------- View Transition cross-fade ---------- */
/* A utility for the light/dark and Liquid Glass toggles. It starts a View Transition,
   runs the change inside it, and returns the transition object (or null if the
   browser doesn't support it). The caller can await transition.finished. */
export function crossFade(change) {
  if (!document.startViewTransition) return null;
  document.documentElement.classList.add('is-fading');
  try {
    const t = document.startViewTransition(change);
    t.finished.finally(() => document.documentElement.classList.remove('is-fading'));
    return t;
  } catch (err) {
    document.documentElement.classList.remove('is-fading');
    return null;
  }
}

/* ---------- "Less motion" helper ---------- */
export function lessMotion() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* ---------- Wait helper ---------- */
export function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/* ---------- "Scroll edge" helper (for Liquid Glass) ---------- */
/* Shows/hides the top edge tint when the page scrolls. */
export function updateScrollEdge() {
  const root = document.documentElement;
  const scrolled = window.scrollY > 0;
  root.classList.toggle('is-scrolling', scrolled);
}
if (typeof window !== 'undefined') window.addEventListener('scroll', updateScrollEdge, { passive: true });