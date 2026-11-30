// ==========================================================
// spotlight.js — Spotlight search (⌘K / /)
// ==========================================================

import { getPortfolioData } from './data-store.js';

function buildIndex() {
  const data = getPortfolioData();
  const list = [];

  (data.site?.navLinks || []).forEach(n => {
    list.push({ title: n.id === 'about' ? `About ${data.site?.shortName || 'Ankur'}` : n.label, url: n.href, section: n.label });
    if (n.id === 'home') {
      list.push({ title: data.horizon?.copy?.replayLabel || 'Replay Gargantua', keywords: 'black hole gargantua intro horizon tour restart', action: 'replay-tour', section: 'Intro' });
    }
  });

  (data.about?.sectionsMeta || []).forEach(s => {
    if (s.id !== 'about') {
      list.push({ title: `${s.title} — ${s.subtitle}`, url: `/about/#${s.id}`, section: 'About' });
    }
  });
  if (data.about?.timeline) {
    list.push({ title: `${data.about.timeline.heading || 'Experience Timeline'}`, url: '/about/#timeline', section: 'About' });
  }

  (data.writings || []).forEach(w => {
    const href = w.hasStaticPage && w.slug ? `/writing/${w.slug}/` : (w.url || `/writing/?article=${encodeURIComponent(w.slug || '')}`);
    list.push({ title: w.title, keywords: (w.tags || []).join(' ').toLowerCase(), url: href, section: 'Case Study' });
  });

  (data.projects || []).forEach(p => {
    const href = p.hasStaticPage && p.slug ? `/projects/${p.slug}/` : (p.url || `/projects/?project=${encodeURIComponent(p.slug || '')}`);
    list.push({ title: `${p.name || p.title}${p.stripSubtitle ? ' — ' + p.stripSubtitle : ''}`, keywords: (p.tags || []).join(' ').toLowerCase(), url: href, section: 'Project' });
    (p.actions || []).filter(a => a.external && a.href).forEach(a => {
      list.push({ title: `${p.name || p.title} (${a.label.replace(/\s*↗$/, '')})`, url: a.href, section: 'Live App' });
    });
  });

  const seenUrls = new Set(list.map(i => i.url));
  const addLink = (title, url, section = 'Link') => {
    if (!url || url.startsWith('mailto:') || seenUrls.has(url)) return;
    seenUrls.add(url);
    list.push({ title, url, section });
  };

  (data.widgets?.contact?.actions || []).forEach(act => {
    addLink(`${act.label.charAt(0).toUpperCase() + act.label.slice(1)} (${data.site?.shortName || 'Ankur'})`, act.href, 'Link');
  });
  (data.widgets?.switcher?.apps || []).forEach(app => {
    (app.cards || []).forEach(card => {
      if (card.external && card.href) addLink(card.title, card.href, app.label || 'Link');
    });
  });

  return list;
}

function init() {
  const spotlight = document.querySelector('.spotlight');
  const input = spotlight?.querySelector('.sl-input');
  const results = spotlight?.querySelector('.sl-results');
  const searchBtn = document.querySelector('.nav-search');

  if (!spotlight || !input || !results) return;

  const INDEX = buildIndex();

  let selectedIndex = 0;

  function openSpotlight() {
    spotlight.hidden = false;
    input.value = '';
    selectedIndex = 0;
    renderResults('');
    input.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeSpotlight() {
    spotlight.hidden = true;
    document.body.style.overflow = '';
  }

  function renderResults(query) {
    const q = query.toLowerCase();
    const matches = q ? INDEX.filter(item =>
      item.title.toLowerCase().includes(q) ||
      item.section.toLowerCase().includes(q) ||
      (item.keywords && item.keywords.includes(q))
    ) : INDEX;
    results.innerHTML = matches.map((item, i) => `
      <li role="option" ${i === selectedIndex ? 'aria-selected="true"' : ''} data-url="${escapeHtml(item.url || '')}" data-action="${escapeHtml(item.action || '')}">
        <span class="sl-title">${escapeHtml(item.title)}</span>
        <span class="sl-section">${escapeHtml(item.section)}</span>
      </li>
    `).join('') || '<li class="sl-none">No matches</li>';
  }

  function activateItem(item) {
    if (!item) return;
    if (item.dataset.action === 'replay-tour') {
      closeSpotlight();
      const replayBtn = document.querySelector('[data-replay-tour]') || document.getElementById('hz-rewind');
      if (replayBtn) {
        replayBtn.click();
      } else {
        try { sessionStorage.removeItem('hz_done'); } catch {}
        window.location.href = '/?tour=1';
      }
      return;
    }
    if (item.dataset.url) {
      window.location.href = item.dataset.url;
    }
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"]/g, c => ({ '&': '&', '<': '<', '>': '>', '"': '"' }[c]));
  }

  // Keyboard
  document.addEventListener('keydown', e => {
    const isShortcut = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
    const isSlash = e.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);

    if (isShortcut || isSlash) {
      e.preventDefault();
      if (spotlight.hidden) openSpotlight();
      else closeSpotlight();
      return;
    }

    if (spotlight.hidden) return;

    if (e.key === 'Escape') closeSpotlight();
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const items = results.querySelectorAll('[role="option"]');
      if (items.length) {
        selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
        updateSelection();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const items = results.querySelectorAll('[role="option"]');
      if (items.length) {
        selectedIndex = Math.max(selectedIndex - 1, 0);
        updateSelection();
      }
    } else if (e.key === 'Enter') {
      const item = results.querySelector('[aria-selected="true"]');
      activateItem(item);
    }
  });

  input.addEventListener('input', () => {
    selectedIndex = 0;
    renderResults(input.value);
  });

  results.addEventListener('click', e => {
    activateItem(e.target.closest('[role="option"]'));
  });

  function updateSelection() {
    results.querySelectorAll('[role="option"]').forEach((el, i) => {
      el.setAttribute('aria-selected', i === selectedIndex);
      if (i === selectedIndex) el.scrollIntoView({ block: 'nearest' });
    });
  }

  searchBtn?.addEventListener('click', () => {
    if (spotlight.hidden) openSpotlight();
    else closeSpotlight();
  });

  // Close on backdrop click
  spotlight.addEventListener('click', e => {
    if (e.target === spotlight) closeSpotlight();
  });
}

init();