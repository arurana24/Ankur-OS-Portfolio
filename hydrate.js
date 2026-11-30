/* ==========================================================================
   hydrate.js — Dynamically hydrates Home, About, Writing, Projects,
   Spotlight placeholders, and navigation cleanly from ./data-store.js while
   preserving exact markup, CSS classes, animations, and responsive behavior.
   ========================================================================== */

import { getPortfolioData, resolveAsset, escapeHtml } from './data-store.js';

const CONTACT_SVG = {
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"/><path d="M4 13h3l3 3h4l3 -3h3"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>'
};

const data = getPortfolioData();

function setText(el, val) {
  if (el && typeof val === 'string') el.textContent = val;
}

function hydrateChrome(isHome) {
  const navEl = document.querySelector('nav.nav');
  if (navEl && Array.isArray(data.site?.navLinks)) {
    const links = navEl.querySelectorAll('a.nav-link');
    data.site.navLinks.forEach((item, i) => {
      if (links[i]) {
        links[i].textContent = item.label || links[i].textContent;
        links[i].setAttribute('href', item.href || '/');
        links[i].removeAttribute('target');
        links[i].removeAttribute('rel');
      }
    });
  }
  document.querySelectorAll('a[href^="/"], a[href^="#"], a[href^="mailto:"]').forEach(a => {
    a.removeAttribute('target');
  });
  const slInput = document.querySelector('.spotlight .sl-input');
  if (slInput) {
    slInput.placeholder = (isHome ? data.site?.searchPlaceholderHome : data.site?.searchPlaceholderSub) || slInput.placeholder;
  }
  const slHint = document.querySelector('.spotlight .sl-hint');
  if (slHint && data.site?.searchHint) slHint.textContent = data.site.searchHint;
}

function hydrateHome() {
  const meta = data.site?.pagesMeta?.home;
  if (meta?.title) document.title = meta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && meta?.description) metaDesc.setAttribute('content', meta.description);

  const hzCopy = data.horizon?.copy || {};
  setText(document.getElementById('hz-skip'), hzCopy.skipLabel);
  setText(document.getElementById('hz-cue'), hzCopy.cue);

  const controls = data.site?.homeControls || {};
  const raEditSpan = document.querySelector('.ra-edit span');
  if (raEditSpan && controls.editLabel) raEditSpan.textContent = controls.editLabel;
  const raReplayBtn = document.querySelector('.ra-replay');
  const raReplaySpan = raReplayBtn?.querySelector('span');
  const replayLabel = controls.replayLabel || hzCopy.replayLabel;
  if (replayLabel) {
    if (raReplaySpan) raReplaySpan.textContent = replayLabel;
    if (raReplayBtn) raReplayBtn.setAttribute('aria-label', replayLabel);
    const hzRewind = document.getElementById('hz-rewind');
    if (hzRewind) {
      hzRewind.setAttribute('aria-label', replayLabel);
      hzRewind.setAttribute('title', replayLabel);
    }
  }
  const raReset = document.querySelector('.ra-reset');
  if (raReset && controls.resetLabel) raReset.textContent = controls.resetLabel;
  const raDone = document.querySelector('.ra-done');
  if (raDone && controls.doneLabel) raDone.textContent = controls.doneLabel;

  // Apply default widget order and visibility (user custom layout stays preserved by rearrange.js)
  const grid = document.querySelector('.grid');
  if (grid) {
    const order = Array.isArray(data.widgetsOrder) ? data.widgetsOrder : [];
    const vis = data.widgetsVisibility || {};
    order.forEach(cls => {
      const tile = grid.querySelector(`:scope > .${cls}`);
      if (tile) grid.appendChild(tile);
    });
    grid.querySelectorAll(':scope > .tile').forEach(tile => {
      const cls = [...tile.classList].find(c => c.startsWith('tile--'));
      if (cls && cls in vis) tile.hidden = vis[cls] === false;
    });
  }

  // 1. Intro
  const intro = data.widgets?.intro || {};
  const introTile = document.querySelector('.tile--intro');
  if (introTile) {
    const h1 = introTile.querySelector('.intro-title');
    if (h1) {
      h1.innerHTML = `<span class="intro-line">${escapeHtml(intro.line1Prefix || 'Ankur')} <span class="muted">${escapeHtml(intro.line1Muted || 'is currently')}</span></span><span class="intro-line muted">${escapeHtml(intro.line2 || 'obsessed over')}</span><span class="intro-line">${escapeHtml(intro.line3 || 'product strategy')}</span>`;
    }
    const body = introTile.querySelector('.intro-body');
    if (body && Array.isArray(intro.paragraphsHtml)) {
      body.innerHTML = intro.paragraphsHtml.map(p => `<p>${p}</p>`).join('');
    }
    const thoughtBtn = introTile.querySelector('.intro-thought');
    const thoughtTxt = thoughtBtn?.querySelector('.intro-thought-text');
    if (thoughtBtn && thoughtTxt) {
      if (intro.initialThought) thoughtTxt.textContent = intro.initialThought;
      const lines = Array.isArray(intro.thoughts) && intro.thoughts.length ? intro.thoughts : [intro.initialThought || ''];
      let idx = 0;
      if (thoughtBtn.dataset.bound !== '1') {
        thoughtBtn.dataset.bound = '1';
        thoughtBtn.addEventListener('click', () => {
          idx = (idx + 1) % lines.length;
          thoughtTxt.textContent = lines[idx];
        });
      }
    }
  }

  // 2. Avatar / Memoji
  const av = data.widgets?.avatar || {};
  const avTile = document.querySelector('.tile--avatar');
  if (avTile) {
    const px = avTile.querySelector('.avatar-pixel');
    const ph = avTile.querySelector('.avatar-photo');
    const mj = avTile.querySelector('.avatar-memoji');
    const sp = avTile.querySelector('.siri-placeholder');
    if (px && av.pixelImg) { px.src = resolveAsset(av.pixelImg); if (av.pixelAlt) px.alt = av.pixelAlt; }
    if (ph && av.photoImg) ph.src = resolveAsset(av.photoImg);
    if (mj && av.memojiImg) mj.src = resolveAsset(av.memojiImg);
    if (sp && av.siriPlaceholder) sp.textContent = av.siriPlaceholder;
  }

  // 3. Office Hours
  const office = data.widgets?.office || {};
  const officeTile = document.querySelector('.tile--office');
  if (officeTile) {
    if (office.email) officeTile.dataset.email = office.email;
    if (office.calendlyUrl) officeTile.dataset.calendly = office.calendlyUrl;
    const eventsUl = officeTile.querySelector('.ch-events');
    if (eventsUl && Array.isArray(office.events)) {
      const openItem = eventsUl.querySelector('.ch-event--open');
      eventsUl.querySelectorAll('.ch-event--booked').forEach(el => el.remove());
      const bookedHtml = office.events.map(ev =>
        `<li class="ch-event ch-event--booked"><span class="ch-title">${escapeHtml(ev.title)}</span><span class="ch-time">${escapeHtml(ev.time)}</span></li>`
      ).join('');
      if (openItem) openItem.insertAdjacentHTML('beforebegin', bookedHtml);
      if (openItem && office.openSlot) {
        const titleEl = openItem.querySelector('.ch-title');
        const statusEl = openItem.querySelector('.ch-status');
        const ctaEl = openItem.querySelector('.ch-cta');
        setText(titleEl, office.openSlot.title);
        setText(statusEl, office.openSlot.status);
        setText(ctaEl, office.openSlot.cta);
      }
    }
    const footEl = officeTile.querySelector('.ch-foot');
    if (footEl && office.footer) {
      footEl.innerHTML = `${escapeHtml(office.footer)}<span class="sr-only"> ${escapeHtml(office.footerSrOnly || '')}</span>`;
    }
  }

  // 4. App Switcher
  const sw = data.widgets?.switcher || {};
  const swTile = document.querySelector('.tile--switcher');
  if (swTile && Array.isArray(sw.apps) && sw.apps.length) {
    if (sw.ariaLabel) swTile.setAttribute('aria-label', sw.ariaLabel);
    const cardsBox = swTile.querySelector('.sw-cards');
    const dockBox = swTile.querySelector('.sw-dock');
    const labelIcon = swTile.querySelector('.sw-label-icon');
    const labelName = swTile.querySelector('.sw-label-name');
    const firstApp = sw.apps[0];
    if (labelIcon && firstApp.icon) labelIcon.src = resolveAsset(firstApp.icon);
    if (labelName && firstApp.label) labelName.textContent = firstApp.label;

    if (cardsBox) {
      cardsBox.innerHTML = sw.apps.map((app, idx) => {
        const cardsMarkup = (app.cards || []).map(card => {
          const iconHtml = card.icon
            ? `<img src="${resolveAsset(card.icon)}" alt="" loading="lazy" decoding="async">`
            : (card.emoji ? `<span class="sw-emoji">${escapeHtml(card.emoji)}</span>` : '');
          const inner = `<span class="sw-card-title">${iconHtml}<span class="sw-card-text">${escapeHtml(card.title)}</span></span><span class="sw-card-url">${escapeHtml(card.subtitle || '')}</span>`;
          if (card.href) {
            const rel = card.external ? ' target="_blank" rel="noopener"' : '';
            return `<a class="sw-card" href="${escapeHtml(card.href)}"${rel}>${inner}</a>`;
          }
          return `<div class="sw-card">${inner}</div>`;
        }).join('');
        return `<div class="sw-panel${idx === 0 ? ' is-active' : ''}" data-app="${escapeHtml(app.id)}">${cardsMarkup}</div>`;
      }).join('');
    }
    if (dockBox) {
      dockBox.innerHTML = sw.apps.map((app, idx) => `
        <button type="button" class="sw-app${idx === 0 ? ' is-active' : ''}${app.padded ? ' sw-app--padded' : ''}" data-app="${escapeHtml(app.id)}" aria-label="${escapeHtml(app.ariaLabel || app.label)}" aria-pressed="${idx === 0 ? 'true' : 'false'}">
          <img src="${resolveAsset(app.icon)}" alt="">
        </button>`
      ).join('');
    }
  }

  // 5. Mindset & Notes Tile + Popup Modal
  const ms = data.widgets?.mindset || {};
  const msTile = document.querySelector('.tile--newsletter');
  const notes = Array.isArray(ms.notes) ? ms.notes : [];
  if (msTile) {
    setText(msTile.querySelector('.ml-heading'), ms.sidebarHeading);
    setText(msTile.querySelector('.ml-title a'), ms.title);
    setText(msTile.querySelector('.ml-sub'), ms.subtitle);
    const subLink = msTile.querySelector('.ml-subscribe');
    if (subLink) {
      if (ms.ctaLabel) subLink.textContent = ms.ctaLabel;
      if (ms.ctaHref) subLink.setAttribute('href', ms.ctaHref);
    }
    const countEl = msTile.querySelector('.ml-count');
    if (countEl) countEl.textContent = String(notes.length);

    const listEl = msTile.querySelector('.ml-list');
    if (listEl && notes.length) {
      listEl.innerHTML = notes.map(n => `
        <li class="ml-item">
          <button type="button" class="ml-row${n.isNew ? ' ml-new' : ''}${n.isRead ? ' is-read' : ''}" data-note="${escapeHtml(n.id)}">
            <span class="ml-dot"></span><span class="ml-from">${escapeHtml(n.from)}</span><span class="ml-date">${escapeHtml(n.badge)}</span>
            <span class="ml-subject">${escapeHtml(n.subject)}</span>
            <span class="ml-preview">${escapeHtml(n.preview)}</span>
          </button>
        </li>`).join('');
    }
  }
  initMindsetModal(ms);

  // 6. Freeform modal copy
  const ff = data.widgets?.freeform || {};
  const ffTile = document.querySelector('.tile--freeform');
  if (ffTile) {
    if (ff.ariaLabel) ffTile.setAttribute('aria-label', ff.ariaLabel);
    setText(ffTile.querySelector('.ff-reset p'), ff.resetTitle);
    setText(ffTile.querySelector('.ff-reset small'), ff.resetBody);
  }

  // 7. Photo Booth + Modal
  const pb = data.widgets?.photobooth || {};
  const pbTile = document.querySelector('.tile--photobooth');
  if (pbTile) {
    const appImg = pbTile.querySelector('.tile-app-icon');
    const bigImg = pbTile.querySelector('.pb-app-icon');
    if (appImg && pb.icon) appImg.src = resolveAsset(pb.icon);
    if (bigImg && pb.icon) bigImg.src = resolveAsset(pb.icon);
    const cap = pbTile.querySelector('.caption');
    if (cap && pb.caption) {
      cap.innerHTML = `<span aria-hidden="true">&#x1F4F8; </span>${escapeHtml(pb.caption)}<span class="sr-only">${escapeHtml(pb.captionSrOnly || '')}</span>`;
    }
  }
  const pbModal = document.querySelector('.pb-modal');
  if (pbModal) {
    setText(pbModal.querySelector('.pb-title'), pb.modalTitle);
    const effBox = pbModal.querySelector('.pb-effects');
    if (effBox && Array.isArray(pb.filters) && pb.filters.length) {
      effBox.innerHTML = pb.filters.map((f, i) =>
        `<button type="button" class="pb-effect${i === 0 ? ' is-active' : ''}" data-filter="${escapeHtml(f.filter)}" aria-label="${escapeHtml(f.label)}">${escapeHtml(f.label)}</button>`
      ).join('');
    }
  }

  // 8. Travel Photos Slides
  const ph = data.widgets?.photos || {};
  const phTile = document.querySelector('.tile--photos');
  if (phTile) {
    if (ph.ariaLabel) phTile.setAttribute('aria-label', ph.ariaLabel);
    const slidesBox = phTile.querySelector('.ph-slides');
    if (slidesBox && Array.isArray(ph.slides) && ph.slides.length) {
      slidesBox.innerHTML = ph.slides.map((s, idx) => `
        <figure class="ph-slide${idx === 0 ? ' is-active' : ''}"
                data-device="${escapeHtml(s.device || '')}" data-lens="${escapeHtml(s.lens || '')}" data-mp="${escapeHtml(s.mp || '')}" data-date="${escapeHtml(s.date || '')}">
          <img src="${resolveAsset(s.src)}" alt="${escapeHtml(s.alt || s.caption || '')}"${idx === 0 ? '' : ' loading="lazy"'} decoding="async">
          <figcaption>${escapeHtml(s.caption || '')}</figcaption>
        </figure>`).join('');
    }
  }

  // 9. YouTube Music
  const mu = data.widgets?.music || {};
  const muTile = document.querySelector('.tile--spotify');
  if (muTile && Array.isArray(mu.tracks) && mu.tracks.length) {
    const first = mu.tracks[0];
    const openEl = muTile.querySelector('.sp-open');
    if (openEl) {
      if (mu.playlistUrl) openEl.href = mu.playlistUrl;
      if (mu.openLabel) openEl.textContent = mu.openLabel;
    }
    const cover = muTile.querySelector('.sp-cover');
    if (cover) cover.src = resolveAsset(mu.coverImg || first.img);
    setText(muTile.querySelector('.sp-kicker'), `${mu.playlistName || 'FOCUSED'} · ${mu.tracks.length} tracks`);
    setText(muTile.querySelector('.sp-title'), first.title);
    setText(muTile.querySelector('.sp-artist'), first.artist);
    setText(muTile.querySelector('.sp-detail'), first.duration);
    const heroPlay = muTile.querySelector('.sp-play');
    if (heroPlay && first.url) heroPlay.href = first.url;
    const pCover = muTile.querySelector('.sp-player-cover');
    if (pCover) pCover.src = resolveAsset(first.img);
    setText(muTile.querySelector('.sp-player-title'), first.title);
    setText(muTile.querySelector('.sp-player-artist'), `${first.artist} · ${mu.playlistName || 'FOCUSED'}`);

    const list = muTile.querySelector('.sp-list');
    if (list) {
      list.innerHTML = mu.tracks.map((tr, i) => `
        <li><button type="button" class="sp-row${i === 0 ? ' is-active' : ''}" aria-pressed="${i === 0 ? 'true' : 'false'}"
              data-detail="${escapeHtml(tr.duration)}" data-color="${escapeHtml(tr.color)}"
              data-url="${escapeHtml(tr.url)}">
          <span class="sp-num">${i + 1}</span>
          <img src="${resolveAsset(tr.img)}" alt="" loading="lazy">
          <span class="sp-name"><span class="sp-name-title">${escapeHtml(tr.title)}</span><small>${escapeHtml(tr.artist)}</small></span>
          <span class="sp-count">${escapeHtml(tr.duration)}</span>
        </button></li>`).join('');
    }
  }

  // 10. Bookshelf
  const bk = data.widgets?.books || {};
  const bkTile = document.querySelector('.tile--books');
  if (bkTile) {
    setText(bkTile.querySelector('.bk-tile-title'), bk.title);
    setText(bkTile.querySelector('.bk-tile-sub'), bk.subtitle);
    const shelf = bkTile.querySelector('.bk-tile-shelf');
    if (shelf && Array.isArray(bk.items)) {
      shelf.innerHTML = bk.items.map(b =>
        `<img class="bk-tile-cover" src="${resolveAsset(b.src)}" alt="${escapeHtml(b.title)}" loading="lazy">`
      ).join('');
    }
  }

  // 11. Contact
  const ct = data.widgets?.contact || {};
  const ctTile = document.querySelector('.tile--contact');
  if (ctTile) {
    const ctPhoto = ctTile.querySelector('.ct-photo');
    if (ctPhoto && ct.avatarImg) ctPhoto.src = resolveAsset(ct.avatarImg);
    setText(ctTile.querySelector('.ct-name'), ct.name);
    setText(ctTile.querySelector('.ct-note'), ct.note);
    const actionsBox = ctTile.querySelector('.ct-actions');
    if (actionsBox && Array.isArray(ct.actions)) {
      actionsBox.innerHTML = ct.actions.map(act => {
        const iconSvg = CONTACT_SVG[act.icon] || CONTACT_SVG.mail;
        const isMail = String(act.href || '').startsWith('mailto:');
        const isExternal = act.external !== false && !isMail && /^https?:\/\//i.test(String(act.href || ''));
        const target = isExternal ? ' target="_blank" rel="noopener"' : '';
        return `<a class="ct-action" href="${escapeHtml(act.href)}"${target}>${iconSvg}<span>${escapeHtml(act.label)}</span></a>`;
      }).join('');
    }
    const emailLink = ctTile.querySelector('.ct-field-link');
    if (emailLink && ct.email) {
      emailLink.href = `mailto:${ct.email}`;
      setText(emailLink.querySelector('.ct-field-value'), ct.email);
    }
  }

  // 12. Find My
  const fm = data.widgets?.findmy || {};
  const fmTile = document.querySelector('.tile--findmy');
  if (fmTile) {
    if (fm.ariaLabel) fmTile.setAttribute('aria-label', fm.ariaLabel);
    const mapImg = fmTile.querySelector('.fm-map-img');
    if (mapImg && fm.mapImg) mapImg.src = resolveAsset(fm.mapImg);
    const pinImg = fmTile.querySelector('.fm-pin img');
    if (pinImg && fm.pinImg) pinImg.src = resolveAsset(fm.pinImg);
    const cardImg = fmTile.querySelector('.fm-card img');
    if (cardImg && fm.pinImg) cardImg.src = resolveAsset(fm.pinImg);
    setText(fmTile.querySelector('.fm-card-text strong'), fm.name);
    setText(fmTile.querySelector('.fm-legal'), fm.legal);
  }

  // 13. Featured Story (News)
  const nw = data.widgets?.news || {};
  const nwTile = document.querySelector('.tile--news');
  if (nwTile) {
    if (nw.href) nwTile.setAttribute('href', nw.href);
    if (nw.ariaLabel) nwTile.setAttribute('aria-label', nw.ariaLabel);
    const light = nwTile.querySelector('.nw-cover--light');
    const dark = nwTile.querySelector('.nw-cover--dark');
    if (light && nw.lightImg) light.src = resolveAsset(nw.lightImg);
    if (dark && nw.darkImg) dark.src = resolveAsset(nw.darkImg);
    setText(nwTile.querySelector('.nw-source'), nw.source);
    setText(nwTile.querySelector('.nw-title'), nw.title);
    const nwApp = nwTile.querySelector('.nw-app');
    if (nwApp) {
      nwApp.innerHTML = `<img src="${resolveAsset(nw.appIcon || 'assets/apps/notion.svg')}" alt="" loading="lazy">${escapeHtml(nw.appLabel || 'Read About Me')}`;
    }
  }

  // 14. Shortcut tile
  const sc = data.widgets?.shortcut || {};
  const scTile = document.querySelector('.tile--shortcut');
  if (scTile) {
    setText(scTile.querySelector('.kc-key--mod .kc-cap'), sc.modKey);
    setText(scTile.querySelector('.kc-key:not(.kc-key--mod) .kc-cap'), sc.key);
    setText(scTile.querySelector('.kc-hint'), sc.hint);
    setText(scTile.querySelector('.kc-tap'), sc.tapLabel);
  }
}

function initMindsetModal(ms) {
  const modal = document.getElementById('ml-modal');
  if (!modal) return;
  const kicker = document.getElementById('ml-modal-kicker');
  const tag = document.getElementById('ml-modal-tag');
  const title = document.getElementById('ml-modal-title');
  const copy = document.getElementById('ml-modal-copy');
  const points = document.getElementById('ml-modal-points');
  const tabsBox = modal.querySelector('.ml-modal-tabs');
  const footLink = modal.querySelector('.ml-modal-link');
  const notes = Array.isArray(ms.notes) ? ms.notes : [];
  const noteMap = new Map(notes.map(n => [n.id, n]));

  if (footLink) {
    if (ms.modalFooterLabel) footLink.textContent = ms.modalFooterLabel;
    if (ms.modalFooterHref) footLink.setAttribute('href', ms.modalFooterHref);
  }

  if (tabsBox && notes.length) {
    tabsBox.innerHTML = notes.map(n =>
      `<button type="button" class="ml-modal-tab" data-note="${escapeHtml(n.id)}">${escapeHtml(n.from)}</button>`
    ).join('');
  }

  let lastFocus = null;
  function render(key) {
    const item = noteMap.get(key);
    if (!item) return;
    if (kicker) kicker.textContent = item.kicker || ms.modalKicker || 'Mindset';
    if (tag) tag.textContent = item.tag || '';
    if (title) title.textContent = item.title || '';
    if (copy) {
      copy.innerHTML = '';
      (item.paragraphs || []).forEach(txt => {
        const p = document.createElement('p');
        p.textContent = txt;
        copy.appendChild(p);
      });
    }
    if (points) {
      points.innerHTML = '';
      (item.bullets || []).forEach(txt => {
        const li = document.createElement('li');
        li.textContent = txt;
        points.appendChild(li);
      });
    }
    modal.querySelectorAll('.ml-modal-tab').forEach(t => {
      t.classList.toggle('is-active', t.dataset.note === key);
    });
  }

  function openNote(key, trigger) {
    lastFocus = trigger || document.activeElement;
    render(key);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modal.querySelector('.ml-modal-close')?.focus();
  }

  function closeNote() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  document.querySelectorAll('.tile--newsletter .ml-row[data-note]').forEach(row => {
    row.addEventListener('click', () => {
      row.classList.add('is-read');
      openNote(row.dataset.note, row);
    });
  });

  if (modal.dataset.bound !== '1') {
    modal.dataset.bound = '1';
    tabsBox?.addEventListener('click', e => {
      const tab = e.target.closest('.ml-modal-tab');
      if (tab) render(tab.dataset.note);
    });
    modal.querySelectorAll('[data-ml-close]').forEach(el => el.addEventListener('click', closeNote));
    modal.addEventListener('click', e => { if (e.target === modal) closeNote(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeNote(); });
  }
}

function hydrateAbout() {
  const ab = data.about || {};
  const meta = data.site?.pagesMeta?.about;
  if (meta?.title) document.title = meta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && meta?.description) metaDesc.setAttribute('content', meta.description);

  setText(document.querySelector('.notes-app-title'), ab.appTitle);
  setText(document.querySelector('.notes-account strong'), ab.accountName);
  const accImg = document.querySelector('.notes-account img');
  if (accImg && ab.accountAvatar) accImg.src = resolveAsset(ab.accountAvatar);

  const sections = Array.isArray(ab.sectionsMeta) ? ab.sectionsMeta : [];
  document.querySelectorAll('.note-count, .folder-count, .notes-account small').forEach(el => {
    el.textContent = el.classList.contains('folder-count') ? String(sections.length) : `${sections.length} notes`;
  });
  setText(document.querySelector('.notes-list-title'), ab.folderName);

  const navList = document.querySelector('.notes-list');
  if (navList && sections.length) {
    navList.querySelectorAll('.note-row[href^="#"]').forEach(el => el.remove());
    navList.insertAdjacentHTML('beforeend', sections.map((s, idx) =>
      `<a class="note-row${idx === 0 ? ' is-selected' : ''}" href="#${escapeHtml(s.id)}"><strong>${escapeHtml(s.title)}</strong><span>${escapeHtml(s.subtitle)}</span></a>`
    ).join(''));
  }

  const doc = document.getElementById('about-document');
  if (!doc) return;

  setText(doc.querySelector('.note-date'), ab.locationBadge);

  const aboutSec = doc.querySelector('#about');
  if (aboutSec) {
    const profImg = aboutSec.querySelector('.note-profile img');
    if (profImg && ab.profileAvatar) {
      profImg.src = resolveAsset(ab.profileAvatar);
      if (ab.profileAvatarAlt) profImg.alt = ab.profileAvatarAlt;
    }
    setText(aboutSec.querySelector('.note-eyebrow'), ab.eyebrow);
    setText(aboutSec.querySelector('h1'), ab.headline);
    setText(aboutSec.querySelector('.note-lede'), ab.lede);
    const introPs = [...aboutSec.querySelectorAll(':scope > p:not(.note-lede)')];
    introPs.forEach(p => p.remove());
    (ab.introParagraphsHtml || []).forEach(html => {
      const p = document.createElement('p');
      p.innerHTML = html;
      aboutSec.appendChild(p);
    });
  }

  const bgSec = doc.querySelector('#background');
  if (bgSec && ab.background) {
    const paras = ab.background.paragraphsHtml || [];
    const quoteHtml = ab.background.quote ? `<blockquote><p>${escapeHtml(ab.background.quote)}</p></blockquote>` : '';
    const p1 = paras[0] ? `<p>${paras[0]}</p>` : '';
    const rest = paras.slice(1).map(p => `<p>${p}</p>`).join('');
    bgSec.innerHTML = `<h2>${escapeHtml(ab.background.heading || 'Background')}</h2>${p1}${quoteHtml}${rest}`;
  }

  const intSec = doc.querySelector('#interests');
  if (intSec && ab.interests) {
    const tagsHtml = (ab.interests.tags || []).map(t => `<span>${escapeHtml(t)}</span>`).join('');
    intSec.innerHTML = `
      <h2>${escapeHtml(ab.interests.heading || 'Interests & Mindset')}</h2>
      ${ab.interests.introHtml ? `<p>${ab.interests.introHtml}</p>` : ''}
      ${ab.interests.tagsPrompt ? `<p>${escapeHtml(ab.interests.tagsPrompt)}</p>` : ''}
      <div class="interest-tags" aria-label="Core traits">${tagsHtml}</div>
      ${ab.interests.closingHtml ? `<p>${ab.interests.closingHtml}</p>` : ''}`;
  }

  const roleSec = doc.querySelector('#current-role');
  if (roleSec && ab.currentFocus) {
    const ps = (ab.currentFocus.paragraphsHtml || []).map(p => `<p>${p}</p>`).join('');
    roleSec.innerHTML = `<h2>${escapeHtml(ab.currentFocus.heading || 'Current Focus')}</h2>${ps}`;
  }

  const skSec = doc.querySelector('#skills');
  if (skSec && ab.skills) {
    const lis = (ab.skills.items || []).map(item =>
      `<li><span aria-hidden="true">&#x2713;</span>${escapeHtml(item)}</li>`
    ).join('');
    skSec.innerHTML = `<h2>${escapeHtml(ab.skills.heading || 'Skills & Credentials')}</h2><ul class="notes-checklist">${lis}</ul>`;
  }

  const tmSec = doc.querySelector('#timeline');
  if (tmSec && ab.timeline) {
    const itemsHtml = (ab.timeline.items || []).map(item => {
      const comp = item.companyUrl
        ? `<a href="${escapeHtml(item.companyUrl)}" target="_blank" rel="noopener">${escapeHtml(item.company)}</a>`
        : escapeHtml(item.company);
      const dets = (item.detailsHtml || []).map(p => `<p>${p}</p>`).join('');
      const tid = item.id || `tm-${Math.random().toString(36).slice(2, 7)}`;
      return `
        <article class="timeline-item" role="listitem">
          <div class="timeline-marker" aria-hidden="true"></div>
          <div class="timeline-content">
            <div class="timeline-header">
              <time class="timeline-date" datetime="${escapeHtml(item.datetime || '')}">${escapeHtml(item.dateRange || '')}</time>
              <h3 class="timeline-role">${escapeHtml(item.role || '')}</h3>
              <p class="timeline-company">${comp} <span class="timeline-location">&ndash; ${escapeHtml(item.location || '')}</span></p>
            </div>
            <button class="timeline-expand" type="button" aria-expanded="false" aria-controls="${escapeHtml(tid)}" aria-label="Expand ${escapeHtml(item.company)} details">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            <div class="timeline-details" id="${escapeHtml(tid)}" hidden>${dets}</div>
          </div>
        </article>`;
    }).join('');
    tmSec.innerHTML = `<h2>${escapeHtml(ab.timeline.heading || 'Experience & Education')}</h2><div class="timeline" role="list" aria-label="Experience and education timeline">${itemsHtml}</div>`;
  }

  const footer = doc.querySelector('.note-footer');
  if (footer && ab.footer) {
    setText(footer.querySelector('p'), ab.footer.prompt);
    const mailA = footer.querySelector('a');
    if (mailA && ab.footer.email) {
      mailA.href = `mailto:${ab.footer.email}?subject=Hello`;
      mailA.textContent = ab.footer.email;
    }
  }
}

function projectHref(p) {
  if (!p) return '/projects/';
  if (p.hasStaticPage && p.slug) return `/projects/${p.slug}/`;
  return p.url || `/projects/?project=${encodeURIComponent(p.slug || '')}`;
}

function projectIconMarkup(icon = {}, isLarge = false) {
  const cls = isLarge ? 'pj-icon pj-icon--lg' : 'pj-icon';
  const sizeCss = icon.size ? `--size: ${icon.size}; ` : '';
  const vtIcon = icon.vtIcon ? ` view-transition-name: ${icon.vtIcon};` : '';
  const style = `${sizeCss}--pj-icon-bg: ${icon.bg || '#172724'}; --pj-icon-ink: ${icon.ink || '#ffffff'};${vtIcon}`;
  const inner = icon.img
    ? `<img src="${resolveAsset(icon.img)}" alt="">`
    : escapeHtml(icon.text || 'P');
  return `<span class="${cls}" style="${escapeHtml(style)}" aria-hidden="true">${inner}</span>`;
}

function hydrateProjectDetail(project) {
  const page = document.querySelector('main.pj');
  if (!page) return;
  const pp = data.projectsPage || {};
  if (!project) {
    page.innerHTML = `<a class="pj-back" href="/projects/">${escapeHtml(pp.backLabel || '← All projects')}</a><header class="pj-head"><div><h1 class="pj-title">Project not found</h1><p class="pj-eyebrow">It may have been archived or removed from data.js.</p></div></header>`;
    return;
  }

  document.title = `${project.name || project.title} | ${data.site?.name || 'Ankur Dhatwalia'}`;
  const ic = project.icon || {};
  const vtName = ic.vtName ? ` style="view-transition-name: ${escapeHtml(ic.vtName)}"` : '';
  const actionsHtml = (project.actions || []).map(a => {
    const cls = a.primary ? 'pj-btn' : 'pj-btn pj-btn--soft';
    const rel = a.external ? ' target="_blank" rel="noopener"' : '';
    return `<a class="${cls}" href="${escapeHtml(a.href)}"${rel}>${escapeHtml(a.label)}</a>`;
  }).join('');

  const factsHtml = (project.facts || []).map(f =>
    `<div><dt>${escapeHtml(f.label)}</dt><dd class="pj-fact-value">${escapeHtml(f.value)}</dd><dd class="pj-fact-note">${escapeHtml(f.note)}</dd></div>`
  ).join('');

  const calloutHtml = project.callout && (project.callout.title || project.callout.bodyHtml)
    ? `<div class="pj-note"><div><strong>${escapeHtml(project.callout.title || '')}</strong><span>${escapeHtml(project.callout.badge || '')}</span></div><p>${project.callout.bodyHtml || ''}</p></div>`
    : '';

  page.innerHTML = `
    <a class="pj-back" href="/projects/">${escapeHtml(pp.backLabel || '← All projects')}</a>
    <header class="pj-app-head">
      ${projectIconMarkup(ic, true)}
      <div class="pj-app-text">
        <h1${vtName}>${escapeHtml(project.name || project.title)}</h1>
        <p class="pj-app-sub">${escapeHtml(project.subtitle || '')}</p>
        <p class="pj-app-meta">${escapeHtml(project.meta || '')}</p>
        <div class="pj-app-actions">${actionsHtml}</div>
      </div>
    </header>
    <dl class="pj-facts">${factsHtml}</dl>
    <section class="pj-section">
      <h2>${escapeHtml(project.sectionHeading || pp.breakdownHeading || 'Case Study Breakdown')}</h2>
      <div class="pj-cols">
        <div class="pj-prose">${project.leftHtml || ''}</div>
        <div class="pj-prose">${project.rightHtml || ''}${calloutHtml}</div>
      </div>
    </section>`;
}

function hydrateProjects() {
  const pp = data.projectsPage || {};
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const params = new URLSearchParams(window.location.search);
  const qSlug = params.get('project') || params.get('p');

  if (qSlug) {
    const match = projects.find(p => p.slug === qSlug);
    hydrateProjectDetail(match);
    return;
  }

  const parts = window.location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length >= 2 && parts[0] === 'projects') {
    const slug = parts[1];
    const match = projects.find(p => p.slug === slug);
    hydrateProjectDetail(match);
    return;
  }

  const meta = data.site?.pagesMeta?.projects;
  if (meta?.title) document.title = meta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && meta?.description) metaDesc.setAttribute('content', meta.description);

  setText(document.querySelector('.pj-head .pj-eyebrow'), pp.eyebrow);
  setText(document.querySelector('.pj-head .pj-title'), pp.title);
  const avatarImg = document.querySelector('.pj-avatar img');
  if (avatarImg && pp.avatarImg) avatarImg.src = resolveAsset(pp.avatarImg);

  const storiesBox = document.querySelector('.pj-stories');
  if (storiesBox) {
    const storyCardsHtml = projects.map((p, idx) => {
      const href = projectHref(p);
      const ic = p.icon || {};
      const vtName = ic.vtName ? ` style="view-transition-name: ${escapeHtml(ic.vtName)}"` : '';
      const strip = `<div class="pj-strip">${projectIconMarkup(ic, false)}<span class="pj-strip-text"><strong${vtName}>${escapeHtml(p.name || p.title)}</strong><span>${escapeHtml(p.stripSubtitle || '')}</span></span><span class="pj-get">${escapeHtml(p.ctaLabel || 'View')}</span></div>`;

      if (p.cardType === 'browser') {
        return `
          <a class="pj-story pj-oldsite ${escapeHtml(p.cardThemeClass || '')}" href="${escapeHtml(href)}">
            <div class="pj-story-clip">
              <div class="pj-story-text">
                <p class="pj-eyebrow">${escapeHtml(p.eyebrow || '')}</p>
                <h2 class="pj-story-title">${escapeHtml(p.title || '')}</h2>
              </div>
              <div class="pj-oldsite-window" aria-hidden="true">
                <span class="pj-oldsite-bar"><i></i><i></i><i></i><span>${escapeHtml(p.previewDomain || '')}</span></span>
                <img src="${resolveAsset(p.image)}" alt="" width="1000" height="667"${idx === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}>
              </div>
              ${strip}
            </div>
          </a>`;
      }
      const cls = p.cardType === 'inset'
        ? `pj-story pj-story--inset ${p.cardThemeClass || ''}`
        : `pj-story pj-story--band ${p.cardThemeClass || ''}`;
      return `
        <a class="${escapeHtml(cls.trim())}" href="${escapeHtml(href)}">
          <div class="pj-story-clip">
            <img class="pj-story-img" src="${resolveAsset(p.image)}" alt="" width="480" height="340"${idx < 3 ? ' fetchpriority="high"' : ' loading="lazy"'}>
            <div class="pj-story-text">
              <p class="pj-eyebrow">${escapeHtml(p.eyebrow || '')}</p>
              <h2 class="pj-story-title">${escapeHtml(p.title || '')}</h2>
            </div>
            ${strip}
          </div>
        </a>`;
    }).join('');

    const exp = pp.experimentsCard;
    const expHtml = exp ? `
      <div class="pj-story pj-collection">
        <div class="pj-story-clip">
          <div class="pj-story-text">
            <p class="pj-eyebrow">${escapeHtml(exp.eyebrow || '')}</p>
            <h2 class="pj-story-title">${escapeHtml(exp.title || '')}</h2>
          </div>
          <ul class="pj-mono-list">
            ${(exp.items || []).map(it => `
              <li>
                <span class="pj-mono" style="--pj-icon-bg: ${escapeHtml(it.bg || '#dde9ff')}; --pj-icon-ink: ${escapeHtml(it.ink || '#1f4596')}" aria-hidden="true">${escapeHtml(it.mono || '')}</span>
                <span class="pj-mono-text"><strong>${escapeHtml(it.title || '')}</strong><span>${escapeHtml(it.subtitle || '')}</span></span>
              </li>`).join('')}
          </ul>
        </div>
      </div>` : '';

    const sd = pp.strategyDecksCard;
    const sdHtml = sd ? `
      <a class="pj-story pj-oldsite" href="${escapeHtml(sd.href || '/writing/')}">
        <div class="pj-story-clip">
          <div class="pj-story-text">
            <p class="pj-eyebrow">${escapeHtml(sd.eyebrow || '')}</p>
            <h2 class="pj-story-title">${escapeHtml(sd.title || '')}</h2>
          </div>
          <div class="pj-oldsite-window" aria-hidden="true">
            <span class="pj-oldsite-bar"><i></i><i></i><i></i><span>${escapeHtml(sd.previewUrl || '/writing/')}</span></span>
            <img src="${resolveAsset(sd.image)}" alt="" width="1000" height="750" loading="lazy">
          </div>
          <div class="pj-strip">
            <span class="pj-icon" style="--size: 44px; --pj-icon-bg: #111; --pj-icon-ink: #fff" aria-hidden="true">${escapeHtml(sd.appMono || 'W')}</span>
            <span class="pj-strip-text"><strong>${escapeHtml(sd.appName || '')}</strong><span>${escapeHtml(sd.appSub || '')}</span></span>
            <span class="pj-get">${escapeHtml(sd.ctaLabel || 'View')}</span>
          </div>
        </div>
      </a>` : '';

    storiesBox.innerHTML = storyCardsHtml + expHtml + sdHtml;
  }

  const ws = pp.workSection;
  if (ws) {
    setText(document.getElementById('pj-work-title'), ws.heading);
    const workList = document.querySelector('.pj-work-list');
    if (workList && Array.isArray(ws.rows)) {
      workList.innerHTML = ws.rows.map(r => {
        const badgeInner = r.img
          ? `<img src="${resolveAsset(r.img)}" alt="" width="28" height="28">`
          : escapeHtml(r.mono || '');
        return `
          <li class="pj-work-row">
            <span class="pj-mono pj-mono--lg" style="--pj-icon-bg: ${escapeHtml(r.bg || '#dde9ff')}; --pj-icon-ink: ${escapeHtml(r.ink || '#1f4596')}" aria-hidden="true">${badgeInner}</span>
            <span class="pj-work-text"><strong>${escapeHtml(r.company || '')}</strong><span>${escapeHtml(r.subtitle || '')}</span></span>
            <span class="pj-work-actions"><a class="pj-get" href="${escapeHtml(r.href || '/')}">${escapeHtml(r.ctaLabel || 'View')}</a></span>
          </li>`;
      }).join('');
    }
  }
}

function writingHref(w) {
  if (!w) return '/writing/';
  if (w.hasStaticPage && w.slug) return `/writing/${w.slug}/`;
  return w.url || `/writing/?article=${encodeURIComponent(w.slug || '')}`;
}

function hydrateWritingArticle(article, allWritings) {
  const page = document.querySelector('main.page');
  if (!page) return;
  const wp = data.writingPage || {};
  if (!article) {
    page.innerHTML = `<section class="tile wr-intro"><a class="wr-back" href="/writing/">${escapeHtml(wp.backLabel || '← All writing')}</a><h1 class="wr-title">Article not found</h1><p class="wr-lede">This entry is not in data.js.</p></section>`;
    return;
  }

  document.title = `${article.title} | ${data.site?.name || 'Ankur Dhatwalia'}`;
  const shareUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(article.shareXText || article.title)}`;
  const tagsHtml = (article.tags || []).map(t => `<span class="wr-chip">${escapeHtml(t)}</span>`).join('');
  const extraLinksHtml = Array.isArray(article.extraLinks) && article.extraLinks.length
    ? `<hr><p class="label">Links</p><div class="wr-share">${article.extraLinks.map(l => `<a class="wr-chip" href="${escapeHtml(l.href)}"${l.external ? ' target="_blank" rel="noopener"' : ''}>${escapeHtml(l.label)}</a>`).join('')}</div>`
    : '';

  const related = (allWritings || []).filter(w => w.slug !== article.slug).slice(0, 3);
  const nc = wp.newsCard || {};
  const moreHtml = `
    <section class="wr-more" aria-labelledby="more-heading">
      <div class="wr-more-head">
        <h2 class="tile-heading" id="more-heading">${escapeHtml(wp.moreHeading || 'More case studies')}</h2>
        <a class="small" href="/writing/">${escapeHtml(wp.viewAllLabel || 'View all →')}</a>
      </div>
      <div class="grid">
        ${related.map(r => `
          <a class="tile wr-card" href="${escapeHtml(writingHref(r))}">
            <img src="${resolveAsset(r.image)}" alt="${escapeHtml(r.imageAlt || r.title)}" loading="lazy">
            <div class="wr-card-text">
              <p class="label">${escapeHtml(r.archiveCategory || '')} &middot; ${escapeHtml(r.shortDate || '')} ${escapeHtml(r.year || '')}</p>
              <p class="wr-card-title">${escapeHtml(r.title)}</p>
            </div>
          </a>`).join('')}
        <div class="tile wr-news">
          <p class="label">${escapeHtml(nc.label || 'Stay in touch')}</p>
          <p class="wr-quote-text">${escapeHtml(nc.text || '')}</p>
          <p class="small">${escapeHtml(nc.emailNote || '')}</p>
          <a class="button" href="${escapeHtml(nc.ctaHref || 'mailto:' + (data.site?.email || ''))}">${escapeHtml(nc.ctaLabel || 'Email Ankur')}</a>
        </div>
      </div>
    </section>`;

  page.innerHTML = `
    <article>
      <div class="wr-top">
        <header class="tile wr-head">
          <a class="wr-back" href="/writing/">${escapeHtml(wp.backLabel || '← All writing')}</a>
          <p class="label">${escapeHtml(article.eyebrow || '')}</p>
          <h1 class="wr-h1">${escapeHtml(article.title)}</h1>
          <p class="wr-summary">${escapeHtml(article.summary || '')}</p>
          <div class="wr-byline">
            <img src="${resolveAsset(article.authorImg || data.site?.avatarPhoto)}" alt="${escapeHtml(article.author || 'Ankur Dhatwalia')}" width="40" height="40">
            <div>
              <strong><a href="/about/">${escapeHtml(article.author || 'Ankur Dhatwalia')}</a></strong>
              <time datetime="${escapeHtml(article.dateIso || '')}">${escapeHtml(article.dateDisplay || '')}${article.readTime ? ` &middot; ${escapeHtml(article.readTime)}` : ''}</time>
            </div>
          </div>
        </header>
        <div class="wr-cover">
          <img src="${resolveAsset(article.image)}" alt="${escapeHtml(article.imageAlt || article.title)}" width="1000" height="750">
        </div>
      </div>
      <div class="wr-body">
        <aside class="wr-aside" aria-label="Article details">
          <p class="label">Topics</p>
          <div class="wr-tags">${tagsHtml}</div>
          ${extraLinksHtml}
          <hr>
          <p class="label">Share</p>
          <div class="wr-share">
            <button type="button" class="wr-copy"><span>Copy link</span></button>
            <a class="wr-chip" href="${escapeHtml(shareUrl)}" target="_blank" rel="noopener">Post on X</a>
          </div>
        </aside>
        <div class="wr-prose">${article.bodyHtml || ''}</div>
      </div>
      ${moreHtml}
    </article>`;
}

function hydrateWriting() {
  const wp = data.writingPage || {};
  const writings = Array.isArray(data.writings) ? data.writings : [];
  const params = new URLSearchParams(window.location.search);
  const qArticle = params.get('article') || params.get('slug');

  if (qArticle) {
    const match = writings.find(w => w.slug === qArticle);
    hydrateWritingArticle(match, writings);
    return;
  }

  const parts = window.location.pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length >= 2 && parts[0] === 'writing') {
    const slug = parts[1];
    const match = writings.find(w => w.slug === slug);
    hydrateWritingArticle(match, writings);
    return;
  }

  const meta = data.site?.pagesMeta?.writing;
  if (meta?.title) document.title = meta.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && meta?.description) metaDesc.setAttribute('content', meta.description);

  const wrIntro = document.querySelector('.wr-intro');
  if (wrIntro) {
    setText(wrIntro.querySelector('.label'), wp.eyebrow);
    setText(document.getElementById('wr-title'), wp.title);
    const ledeEl = wrIntro.querySelector('.wr-lede');
    if (ledeEl && wp.ledeHtml) ledeEl.innerHTML = wp.ledeHtml;

    const countTopic = key => key === 'all'
      ? writings.length
      : writings.filter(w => Array.isArray(w.topics) && w.topics.includes(key)).length;
    const chipDefs = [
      { key: 'all', label: 'All' },
      { key: 'strategy', label: 'Strategy' },
      { key: 'product', label: 'Product' },
      { key: 'brand', label: 'Brand Scan' },
      { key: 'consumer', label: 'Consumer Insight' }
    ];
    const chipsBox = wrIntro.querySelector('.wr-chips');
    if (chipsBox) {
      chipsBox.innerHTML = chipDefs.map((c, idx) =>
        `<button class="wr-chip" type="button" data-topic="${c.key}" aria-pressed="${idx === 0 ? 'true' : 'false'}">${c.label} <span>${countTopic(c.key)}</span></button>`
      ).join('');
    }
  }

  const wrGrid = document.querySelector('.wr-grid');
  if (wrGrid && wrIntro) {
    [...wrGrid.children].forEach(ch => { if (ch !== wrIntro) ch.remove(); });

    const heroItem = writings.find(w => w.layout === 'hero');
    const wideItems = writings.filter(w => w.layout === 'wide');
    const cardItems = writings.filter(w => w !== heroItem && w.layout !== 'wide');

    if (heroItem) {
      wrGrid.insertAdjacentHTML('beforeend', `
        <a class="tile wr-hero" data-topics="${escapeHtml((heroItem.topics || []).join(' '))}" href="${escapeHtml(writingHref(heroItem))}">
          <img src="${resolveAsset(heroItem.image)}" alt="${escapeHtml(heroItem.imageAlt || heroItem.title)}" width="1000" height="750" fetchpriority="high">
          <div class="wr-hero-card">
            <div class="wr-hero-text">
              <p class="label">${escapeHtml(heroItem.label || '')}</p>
              <p class="wr-hero-title">${escapeHtml(heroItem.title)}</p>
              <p class="small">${escapeHtml(heroItem.heroSub || heroItem.summary || '')}</p>
            </div>
            <span class="wr-go" aria-hidden="true">&#x2197;</span>
          </div>
        </a>`);
    }

    cardItems.forEach(item => {
      wrGrid.insertAdjacentHTML('beforeend', `
        <a class="tile wr-card" data-topics="${escapeHtml((item.topics || []).join(' '))}" href="${escapeHtml(writingHref(item))}">
          <img src="${resolveAsset(item.image)}" alt="${escapeHtml(item.imageAlt || item.title)}" width="1000" height="667" loading="lazy" decoding="async">
          <div class="wr-card-text">
            <p class="label">${escapeHtml(item.label || '')}</p>
            <p class="wr-card-title">${escapeHtml(item.title)}</p>
          </div>
        </a>`);
    });

    if (wp.quoteTile) {
      const qt = wp.quoteTile;
      wrGrid.insertAdjacentHTML('beforeend', `
        <a class="tile wr-quote" data-topics="${escapeHtml((qt.topics || ['strategy']).join(' '))}" href="${escapeHtml(qt.href || '/writing/')}">
          <p class="label">${escapeHtml(qt.label || '')}</p>
          <p class="wr-quote-text">${escapeHtml(qt.text || '')}</p>
          <p class="small">${escapeHtml(qt.ctaLabel || '')}</p>
        </a>`);
    }

    wideItems.forEach(item => {
      wrGrid.insertAdjacentHTML('beforeend', `
        <a class="tile wr-card wr-card--wide" data-topics="${escapeHtml((item.topics || []).join(' '))}" href="${escapeHtml(writingHref(item))}">
          <img src="${resolveAsset(item.image)}" alt="${escapeHtml(item.imageAlt || item.title)}" width="1000" height="667" loading="lazy" decoding="async">
          <div class="wr-card-text">
            <p class="label">${escapeHtml(item.label || '')}</p>
            <p class="wr-card-title">${escapeHtml(item.title)}</p>
            <p class="wr-card-summary">${escapeHtml(item.summary || '')}</p>
          </div>
          <span class="wr-go" aria-hidden="true">&#x2197;</span>
        </a>`);
    });
  }

  const archiveSec = document.getElementById('everything');
  if (archiveSec) {
    setText(document.getElementById('wr-everything'), wp.archiveHeading);
    setText(archiveSec.querySelector('.wr-list-status'), `${writings.length} case studies, newest first`);
    const sorted = [...writings].sort((a, b) => (b.dateIso || '').localeCompare(a.dateIso || ''));
    const byYear = new Map();
    sorted.forEach(item => {
      const yr = item.year || (item.dateIso ? item.dateIso.slice(0, 4) : wp.archiveYear || '2026');
      if (!byYear.has(yr)) byYear.set(yr, []);
      byYear.get(yr).push(item);
    });
    archiveSec.querySelectorAll('.wr-year').forEach(el => el.remove());
    for (const [yr, list] of byYear.entries()) {
      const rowsHtml = list.map(w => `
        <li class="wr-row" data-topic="${escapeHtml((w.topics || []).join(' '))}" data-topics="${escapeHtml((w.topics || []).join(' '))}"><a href="${escapeHtml(writingHref(w))}">
          <span class="wr-row-title">${escapeHtml(w.archiveTitle || w.title)}</span>
          <span class="wr-row-meta">${escapeHtml(w.archiveCategory || '')}</span>
          <span class="wr-row-meta wr-row-time">${escapeHtml(w.shortDate || '')}</span>
        </a></li>`).join('');
      archiveSec.insertAdjacentHTML('beforeend', `<div class="wr-year"><h3>${escapeHtml(yr)}</h3><ul>${rowsHtml}</ul></div>`);
    }
  }
}

function initHydration() {
  const path = window.location.pathname.toLowerCase();
  if (path.includes('/arurana24')) return;
  if (path.includes('/about')) {
    hydrateChrome(false);
    hydrateAbout();
  } else if (path.includes('/writing')) {
    hydrateChrome(false);
    hydrateWriting();
  } else if (path.includes('/projects')) {
    hydrateChrome(false);
    hydrateProjects();
  } else if (document.querySelector('.tile--intro')) {
    hydrateChrome(true);
    hydrateHome();
  }
}

initHydration();
