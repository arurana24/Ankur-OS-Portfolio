/* ==========================================================================
   data-store.js — Safe runtime data loader, preview draft manager, and
   serialization helpers around ./data.js (no external backend / no Supabase).
   ========================================================================== */

import { PORTFOLIO_DATA } from './data.js';

const DRAFT_STORAGE_KEY = 'ankur_portfolio_draft_v1';
const ROOT_URL = new URL('./', import.meta.url);

export function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

/**
 * Merges saved/draft overrides onto defaults safely:
 * - Arrays are replaced wholesale so item deletions & reorders stick cleanly.
 * - Missing keys fall back to defaults so empty fields never break rendering.
 */
export function deepMerge(defaults, override) {
  if (override === undefined || override === null) return deepClone(defaults);
  if (Array.isArray(defaults)) {
    return Array.isArray(override) ? deepClone(override) : deepClone(defaults);
  }
  if (!isPlainObject(defaults) || !isPlainObject(override)) {
    return deepClone(override);
  }
  const out = {};
  const keys = new Set([...Object.keys(defaults), ...Object.keys(override)]);
  for (const key of keys) {
    if (key in override) {
      out[key] = key in defaults
        ? deepMerge(defaults[key], override[key])
        : deepClone(override[key]);
    } else {
      out[key] = deepClone(defaults[key]);
    }
  }
  return out;
}

export function resolveAsset(path) {
  if (!path || typeof path !== 'string') return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:|blob:|mailto:|tel:|#|\/)/i.test(trimmed)) return trimmed;
  try {
    return new URL(trimmed, ROOT_URL).href;
  } catch {
    return trimmed;
  }
}

export function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"]/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;'
  }[ch]));
}

export function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

function readPreviewDraftRaw() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function hasPreviewDraft() {
  return readPreviewDraftRaw() !== null;
}

export function getPortfolioData() {
  const draft = readPreviewDraftRaw();
  if (!draft) return deepClone(PORTFOLIO_DATA);
  return deepMerge(PORTFOLIO_DATA, draft);
}

export function savePreviewDraft(data) {
  const merged = deepMerge(PORTFOLIO_DATA, data);
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(merged));
    return true;
  } catch {
    return false;
  }
}

export function resetPreviewDraft() {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function serializeDataJs(data) {
  const clean = deepMerge(PORTFOLIO_DATA, data);
  const body = JSON.stringify(clean, null, 2)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return [
    '/* ==========================================================================',
    "   data.js — Single source of truth for Ankur Dhatwalia's portfolio.",
    '   Managed via /arurana24 or edited directly. Keep pure data exports here so',
    '   the admin GitHub PAT publisher can serialize and commit updates cleanly.',
    '   ========================================================================== */',
    '',
    `export const PORTFOLIO_DATA = ${body};`,
    '',
    'export default PORTFOLIO_DATA;',
    ''
  ].join('\n');
}

export function collectMediaRefs(data = getPortfolioData()) {
  const refs = [];
  const seen = new Set();
  const add = (path, section, label) => {
    const clean = typeof path === 'string' ? path.trim() : '';
    if (!clean) return;
    if (!seen.has(`${section}|${clean}`)) {
      seen.add(`${section}|${clean}`);
      refs.push({ path: clean, section, label });
    }
  };

  add(data.site?.favicon, 'Site', 'Favicon');
  add(data.site?.ogImage, 'Site', 'Social OG Image');
  add(data.site?.avatarPhoto, 'Site', 'Primary Avatar');
  add(data.site?.avatarPixel, 'Site', 'Pixel Avatar');

  (data.horizon?.cards || []).forEach((c, i) => {
    if (c.src) add(c.src, 'Horizon', c.user || `Reel #${i + 1}`);
    if (c.avatar) add(c.avatar, 'Horizon', `${c.user || 'Card'} Avatar`);
  });

  const av = data.widgets?.avatar || {};
  add(av.pixelImg, 'Avatar Tile', 'Pixel Portrait');
  add(av.photoImg, 'Avatar Tile', 'Photo Portrait');
  add(av.memojiImg, 'Avatar Tile', 'Memoji Portrait');

  (data.widgets?.switcher?.apps || []).forEach(app => {
    add(app.icon, 'App Switcher', `${app.label} Dock Icon`);
    (app.cards || []).forEach(card => {
      if (card.icon) add(card.icon, 'App Switcher', card.title);
    });
  });

  add(data.widgets?.photobooth?.icon, 'Photo Booth', 'App Icon');
  (data.widgets?.photos?.slides || []).forEach((s, i) => add(s.src, 'Travel Photos', s.caption || `Slide ${i + 1}`));
  add(data.widgets?.music?.coverImg, 'Music', 'Playlist Cover');
  (data.widgets?.music?.tracks || []).forEach(t => add(t.img, 'Music', t.title));
  (data.widgets?.books?.items || []).forEach(b => add(b.src, 'Bookshelf', b.title));
  add(data.widgets?.contact?.avatarImg, 'Contact Tile', 'Profile Photo');
  add(data.widgets?.findmy?.mapImg, 'Find My', 'Map Backdrop');
  add(data.widgets?.findmy?.pinImg, 'Find My', 'Pin Avatar');
  add(data.widgets?.news?.lightImg, 'News Tile', 'Light Cover');
  add(data.widgets?.news?.darkImg, 'News Tile', 'Dark Cover');
  add(data.widgets?.news?.appIcon, 'News Tile', 'App Icon');

  add(data.notifications?.avatarImg, 'Notifications', 'Banner Avatar');
  add(data.about?.accountAvatar, 'About Page', 'Sidebar Account Avatar');
  add(data.about?.profileAvatar, 'About Page', 'Header Profile Portrait');

  add(data.projectsPage?.avatarImg, 'Projects Page', 'Header Avatar');
  add(data.projectsPage?.strategyDecksCard?.image, 'Projects Page', 'Strategy Decks Preview');
  (data.projectsPage?.workSection?.rows || []).forEach(r => { if (r.img) add(r.img, 'Projects Work', r.company); });
  (data.projects || []).forEach(p => {
    add(p.image, 'Projects', p.name || p.title);
    if (p.icon?.img) add(p.icon.img, 'Projects', `${p.name || p.slug} Icon`);
  });

  (data.writings || []).forEach(w => {
    add(w.image, 'Writings', w.title);
    if (w.authorImg) add(w.authorImg, 'Writings', `${w.title} Author Avatar`);
  });

  return refs;
}

export { PORTFOLIO_DATA };
