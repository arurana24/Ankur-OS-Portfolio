// ==========================================================
// look.js — which version of Sam's picture is showing (pixel art / photo / Memoji)
// ==========================================================

// Returns the saved look, or "pixel" if none.
export function savedLook() {
  try { return localStorage.getItem('look') || 'pixel'; } catch { return 'pixel'; }
}

// Saves the look. Called by memoji.js when the scene finishes.
export function setLook(look) {
  try { localStorage.setItem('look', look); } catch {}
}