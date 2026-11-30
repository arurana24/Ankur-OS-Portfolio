// ==========================================================
// freeform.js — Freeform tile: Ankur's horizontal career & journey board
// ==========================================================

import { getPortfolioData } from './data-store.js';

const FF_DATA = getPortfolioData().widgets?.freeform || {};

const LOGOS = {
  pec: {
    bg: '#0f172a',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 19l8-3.5L20 19z" fill="#38bdf8"/></svg>',
  },
  mv: {
    bg: '#c8325a',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18V6l5 7 5-7v12M17 6l3 12 3-12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  mccann: {
    bg: '#18181b',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="none" stroke="#ffb627" stroke-width="2.4"/><path d="M8 15V9l4 4 4-4v6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  },
  thf: {
    bg: '#0a6462',
    svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18 9.5 8l4.5 6 3-4 4 8z" fill="#fff"/></svg>',
  },
};

const LABELS = FF_DATA.labels || [];
const NOTES = FF_DATA.notes || [];
const ROLES = FF_DATA.roles || [];
const BARS = FF_DATA.bars || [];
const AXIS = FF_DATA.axis || { y: 386, x1: 36, x2: 964, ticks: [] };
const CONNECTORS = FF_DATA.connectors || [];

const SHAPES = [
  { id: 'rect', label: 'Rounded square', path: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z' },
  { id: 'circle', label: 'Circle', path: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' },
  { id: 'tri', label: 'Triangle', path: 'M12 3.5 21 19.5H3z' },
  { id: 'diamond', label: 'Diamond', path: 'M12 2.5 21.5 12 12 21.5 2.5 12z' },
  { id: 'star', label: 'Star', path: 'M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z' },
];

const NOTE_SWATCHES = ['var(--n-yellow)', 'var(--n-green)', 'var(--n-blue)', 'var(--n-pink)', 'var(--n-purple)', 'var(--n-orange)'];
const SHAPE_SWATCHES = ['var(--s-blue)', 'var(--s-green)', 'var(--s-yellow)', 'var(--s-orange)', 'var(--s-pink)', 'var(--s-purple)'];
const PEN_COLORS = [
  { name: 'Ink', color: 'var(--p-ink)' },
  { name: 'Blue', color: 'var(--p-blue)' },
  { name: 'Red', color: 'var(--p-red)' },
  { name: 'Green', color: 'var(--p-green)' },
  { name: 'Orange', color: 'var(--p-orange)' },
];

const BOARD_BOUNDS = { minX: 24, minY: 4, maxX: 980, maxY: 492 };

document.querySelectorAll('.tile--freeform').forEach(setUp);

function setUp(tile) {
  const viewport = tile.querySelector('.ff-viewport');
  const world = tile.querySelector('.ff-world');
  const itemsLayer = tile.querySelector('.ff-items');
  const linksLayer = tile.querySelector('.ff-links-g');
  const strokesLayer = tile.querySelector('.ff-strokes-g');
  const expandBtn = tile.querySelector('.ff-expand');
  const zoomLight = tile.querySelector('.ff-light--zoom');
  const noteBtn = tile.querySelector('[data-add="note"]');
  const shapeBtn = tile.querySelector('[data-add="shape"]');
  const textBtn = tile.querySelector('[data-add="text"]');
  const mediaBtn = tile.querySelector('[data-add="media"]');
  const penBtn = tile.querySelector('[data-add="pen"]');
  const shapesPop = tile.querySelector('.ff-shapes');
  const resetBtn = tile.querySelector('[data-act="reset"]');
  const resetPop = tile.querySelector('.ff-reset');
  const fileInput = tile.querySelector('.ff-file');
  const undoBtn = tile.querySelector('[data-act="undo"]');
  const redoBtn = tile.querySelector('[data-act="redo"]');
  const zoomInBtn = tile.querySelector('[data-zoom="in"]');
  const zoomOutBtn = tile.querySelector('[data-zoom="out"]');
  const zoomValBtn = tile.querySelector('.ff-zoom-value');
  const zoomFitBtn = tile.querySelector('[data-zoom="fit"]');
  const ctxBar = tile.querySelector('.ff-ctx');
  const penBar = tile.querySelector('.ff-penbar');
  const toast = tile.querySelector('.ff-toast');

  let scale = 1;
  let tx = 0;
  let ty = 0;
  let isPanning = false;
  let isPen = false;
  let isEraser = false;
  let penColor = PEN_COLORS[0].color;
  let currentStroke = null;
  let strokePts = [];
  let selectedItem = null;
  let history = [];
  let historyIndex = -1;
  const maxHistory = 40;
  let itemZ = 2;

  const svgEl = (tag, attrs = {}) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };

  function buildAxis(axis) {
    const steps = 14;
    const len = axis.x2 - axis.x1;
    let d = `M ${axis.x1} ${axis.y}`;
    for (let i = 1; i <= steps; i++) {
      const px = axis.x1 + (len * i) / steps;
      const mx = axis.x1 + (len * (i - 0.5)) / steps;
      const wave = (i % 2 === 0 ? 1.5 : -1.5);
      d += ` Q ${mx} ${axis.y + wave} ${px} ${axis.y}`;
    }
    linksLayer.appendChild(svgEl('path', {
      d,
      class: 'ff-axis-line',
      'marker-end': 'url(#ff-arrow)',
    }));

    axis.ticks.forEach(t => {
      linksLayer.appendChild(svgEl('circle', {
        cx: t.x,
        cy: axis.y,
        r: t.now ? 4.5 : 3.5,
        class: t.now ? 'ff-axis-dot--now' : 'ff-axis-dot',
      }));
      const lbl = document.createElement('span');
      lbl.className = 'ff-year' + (t.now ? ' ff-year--now' : '');
      lbl.style.left = `${t.x}px`;
      lbl.style.top = `${axis.y + 12}px`;
      lbl.textContent = t.label;
      itemsLayer.appendChild(lbl);
    });
  }

  function renderBoard() {
    itemsLayer.innerHTML = '';
    linksLayer.innerHTML = '';
    strokesLayer.innerHTML = '';
    hideContext();

    CONNECTORS.forEach(d => {
      linksLayer.appendChild(svgEl('path', {
        d,
        class: 'ff-link-line',
        'marker-end': 'url(#ff-arrow)',
      }));
    });

    buildAxis(AXIS);

    LABELS.forEach(l => {
      const el = document.createElement('div');
      el.className = 'ff-item ff-text ff-text--label';
      el.style.left = `${l.x}px`;
      el.style.top = `${l.y}px`;
      el.innerHTML = `<div class="ff-text-body" data-empty="Label">${escapeHtml(l.text)}</div>`;
      wireItem(el, 'text');
      itemsLayer.appendChild(el);
    });

    NOTES.forEach(n => {
      itemsLayer.appendChild(makeNoteEl(n.text, n.color, n.x, n.y, n.w, n.h, n.fs));
    });

    ROLES.forEach(r => {
      const badge = LOGOS[r.logo];
      const el = document.createElement('div');
      el.className = 'ff-item ff-role';
      el.style.left = `${r.x}px`;
      el.style.top = `${r.y}px`;
      el.style.width = `${r.w}px`;
      el.innerHTML = `
        <div class="ff-role-head">
          <div class="ff-role-logo" style="background:${badge.bg}">${badge.svg}</div>
          <div class="ff-role-who">
            <strong>${escapeHtml(r.title)}</strong>
            <span>${escapeHtml(r.company)}</span>
          </div>
        </div>
        <div class="ff-role-when">${escapeHtml(r.when)}</div>
        <div class="ff-role-where">${escapeHtml(r.where)}</div>
      `;
      wireItem(el, 'role');
      itemsLayer.appendChild(el);
    });

    BARS.forEach(b => {
      const el = document.createElement('div');
      el.className = 'ff-item ff-bar';
      el.style.setProperty('--c', b.color);
      el.style.left = `${b.x}px`;
      el.style.top = `${b.y}px`;
      el.style.width = `${b.w}px`;
      el.innerHTML = `<span>${escapeHtml(b.label)}</span>`;
      wireItem(el, 'bar');
      itemsLayer.appendChild(el);
    });
  }

  function makeNoteEl(text, color, x, y, w = 148, h = 132, fs = 12.5) {
    const el = document.createElement('div');
    el.className = 'ff-item ff-note';
    el.dataset.kind = 'note';
    el.style.setProperty('--c', color);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.fontSize = `${fs}px`;
    el.innerHTML = `<div class="ff-note-text" data-empty="Write a note...">${escapeHtml(text)}</div><span class="ff-handle" aria-hidden="true"></span>`;
    wireItem(el, 'note');
    return el;
  }

  function makeTextEl(text, x, y) {
    const el = document.createElement('div');
    el.className = 'ff-item ff-text';
    el.dataset.kind = 'text';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.minWidth = '120px';
    el.style.fontSize = '15px';
    el.innerHTML = `<div class="ff-text-body" data-empty="Type here...">${escapeHtml(text)}</div><span class="ff-handle" aria-hidden="true"></span>`;
    wireItem(el, 'text');
    return el;
  }

  function makeShapeEl(shape, color, x, y) {
    const el = document.createElement('div');
    el.className = 'ff-item ff-shape';
    el.dataset.kind = 'shape';
    el.style.setProperty('--c', color);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.width = '92px';
    el.style.height = '92px';
    el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${shape.path}"/></svg><span class="ff-handle" aria-hidden="true"></span>`;
    wireItem(el, 'shape');
    return el;
  }

  function applyTransform() {
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    if (zoomValBtn) zoomValBtn.textContent = `${Math.round(scale * 100)}%`;
  }

  function framePreview() {
    const vw = viewport.clientWidth || 640;
    const vh = viewport.clientHeight || 250;
    const bandH = 300;
    const s = Math.max(0.58, Math.min(0.9, (vh - 16) / bandH, vw / 540));
    scale = s;
    tx = -22 * s;
    ty = (vh - bandH * s) / 2 - 125 * s;
    applyTransform();
  }

  function fitBoard() {
    const vw = viewport.clientWidth || 640;
    const vh = viewport.clientHeight || 500;
    const bw = BOARD_BOUNDS.maxX - BOARD_BOUNDS.minX;
    const bh = BOARD_BOUNDS.maxY - BOARD_BOUNDS.minY;
    const pad = 24;
    const s = Math.min((vw - pad * 2) / bw, (vh - pad * 2) / bh);
    scale = Math.max(0.25, Math.min(1.25, s));
    tx = (vw - bw * scale) / 2 - BOARD_BOUNDS.minX * scale;
    ty = (vh - bh * scale) / 2 - BOARD_BOUNDS.minY * scale;
    applyTransform();
  }

  function zoomAround(factor, cx, cy) {
    const oldScale = scale;
    scale = Math.max(0.2, Math.min(3, scale * factor));
    tx = cx - (cx - tx) * (scale / oldScale);
    ty = cy - (cy - ty) * (scale / oldScale);
    applyTransform();
  }

  function centerWorldPoint() {
    const vw = viewport.clientWidth || 500;
    const vh = viewport.clientHeight || 300;
    return {
      x: (vw / 2 - tx) / scale,
      y: (vh / 2 - ty) / scale,
    };
  }

  viewport.addEventListener('wheel', e => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const rect = viewport.getBoundingClientRect();
      zoomAround(e.deltaY < 0 ? 1.1 : 0.9, e.clientX - rect.left, e.clientY - rect.top);
    } else if (tile.classList.contains('is-expanded')) {
      e.preventDefault();
      tx -= e.deltaX;
      ty -= e.deltaY;
      applyTransform();
    }
  }, { passive: false });

  let lastX = 0;
  let lastY = 0;

  viewport.addEventListener('pointerdown', e => {
    if (e.target.closest('.ff-float, .ff-pop')) return;

    if (isPen) {
      if (isEraser) return;
      const rect = viewport.getBoundingClientRect();
      const wx = (e.clientX - rect.left - tx) / scale;
      const wy = (e.clientY - rect.top - ty) / scale;
      strokePts = [[wx, wy]];
      currentStroke = svgEl('path', {
        class: 'ff-stroke',
        stroke: penColor,
        'stroke-width': '3',
        d: `M ${wx.toFixed(1)} ${wy.toFixed(1)}`,
      });
      strokesLayer.appendChild(currentStroke);
      viewport.setPointerCapture?.(e.pointerId);
      e.preventDefault();
      return;
    }

    if (e.target.closest('.ff-item')) return;
    deselect();
    isPanning = true;
    viewport.classList.add('is-panning');
    lastX = e.clientX;
    lastY = e.clientY;
    viewport.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });

  viewport.addEventListener('pointermove', e => {
    if (currentStroke) {
      const rect = viewport.getBoundingClientRect();
      const wx = (e.clientX - rect.left - tx) / scale;
      const wy = (e.clientY - rect.top - ty) / scale;
      strokePts.push([wx, wy]);
      const d = strokePts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
      currentStroke.setAttribute('d', d);
      return;
    }
    if (!isPanning) return;
    tx += e.clientX - lastX;
    ty += e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    applyTransform();
  });

  const endPointer = () => {
    if (currentStroke) {
      currentStroke = null;
      strokePts = [];
      saveState();
    }
    if (isPanning) {
      isPanning = false;
      viewport.classList.remove('is-panning');
    }
  };
  viewport.addEventListener('pointerup', endPointer);
  viewport.addEventListener('pointercancel', endPointer);

  strokesLayer.addEventListener('pointerdown', e => {
    if (!isPen || !isEraser) return;
    const stroke = e.target.closest('.ff-stroke');
    if (stroke) {
      stroke.remove();
      saveState();
      e.stopPropagation();
    }
  });

  zoomInBtn?.addEventListener('click', () => zoomAround(1.2, viewport.clientWidth / 2, viewport.clientHeight / 2));
  zoomOutBtn?.addEventListener('click', () => zoomAround(0.83, viewport.clientWidth / 2, viewport.clientHeight / 2));
  zoomValBtn?.addEventListener('click', () => {
    const c = centerWorldPoint();
    scale = 1;
    tx = viewport.clientWidth / 2 - c.x;
    ty = viewport.clientHeight / 2 - c.y;
    applyTransform();
  });
  zoomFitBtn?.addEventListener('click', fitBoard);

  function toggleExpand() {
    const expanded = expandBtn.getAttribute('aria-expanded') === 'true';
    const next = !expanded;
    expandBtn.setAttribute('aria-expanded', String(next));
    tile.classList.toggle('is-expanded', next);
    document.querySelector('.grid')?.classList.toggle('is-ff-expanded', next);
    requestAnimationFrame(() => {
      if (next) fitBoard();
      else framePreview();
    });
  }
  expandBtn?.addEventListener('click', toggleExpand);
  zoomLight?.addEventListener('click', toggleExpand);

  function wireAllItems() {
    itemsLayer.querySelectorAll('.ff-item').forEach(el => {
      const kind = el.dataset.kind || (el.classList.contains('ff-role') ? 'role' : el.classList.contains('ff-bar') ? 'bar' : el.classList.contains('ff-note') ? 'note' : el.classList.contains('ff-shape') ? 'shape' : 'text');
      wireItem(el, kind);
    });
  }

  function wireItem(el, kind) {
    el.dataset.kind = kind;
    el.tabIndex = 0;

    let mode = null;
    let sx = 0, sy = 0, ox = 0, oy = 0, ow = 0, oh = 0;

    el.addEventListener('pointerdown', e => {
      if (isPen) return;
      if (el.classList.contains('is-editing')) return;
      const handle = e.target.closest('.ff-handle');
      selectItem(el);
      el.style.zIndex = String(++itemZ);
      sx = e.clientX;
      sy = e.clientY;
      ox = parseFloat(el.style.left) || 0;
      oy = parseFloat(el.style.top) || 0;
      ow = el.offsetWidth;
      oh = el.offsetHeight;
      mode = handle ? 'resize' : 'drag';
      el.setPointerCapture?.(e.pointerId);
      e.stopPropagation();
      e.preventDefault();
    });

    el.addEventListener('pointermove', e => {
      if (!mode) return;
      const dx = (e.clientX - sx) / scale;
      const dy = (e.clientY - sy) / scale;
      if (mode === 'drag') {
        el.style.left = `${Math.round(ox + dx)}px`;
        el.style.top = `${Math.round(oy + dy)}px`;
      } else {
        el.style.width = `${Math.max(80, Math.round(ow + dx))}px`;
        if (kind === 'note' || kind === 'shape') {
          el.style.height = `${Math.max(80, Math.round(oh + dy))}px`;
        }
      }
      positionContextBar();
    });

    const stop = () => {
      if (!mode) return;
      mode = null;
      saveState();
    };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointercancel', stop);

    if (kind === 'note' || kind === 'text') {
      el.addEventListener('dblclick', e => {
        e.stopPropagation();
        startEditing(el);
      });
    }
  }

  function startEditing(el) {
    const editable = el.querySelector('.ff-note-text, .ff-text-body');
    if (!editable) return;
    el.classList.add('is-editing');
    editable.contentEditable = 'true';
    editable.focus();
    const finish = () => {
      editable.contentEditable = 'false';
      el.classList.remove('is-editing');
      editable.removeEventListener('blur', finish);
      saveState();
    };
    editable.addEventListener('blur', finish);
  }

  function selectItem(el) {
    if (selectedItem && selectedItem !== el) selectedItem.classList.remove('is-selected');
    selectedItem = el;
    el.classList.add('is-selected');
    renderContextBar();
  }

  function deselect() {
    if (selectedItem) {
      selectedItem.classList.remove('is-selected');
      selectedItem = null;
    }
    hideContext();
  }

  function hideContext() {
    if (ctxBar) ctxBar.hidden = true;
  }

  function positionContextBar() {
    if (!ctxBar || !selectedItem || ctxBar.hidden) return;
    const x = (parseFloat(selectedItem.style.left) || 0) * scale + tx + (selectedItem.offsetWidth * scale) / 2;
    const y = (parseFloat(selectedItem.style.top) || 0) * scale + ty - 42;
    ctxBar.style.left = `${Math.max(90, Math.min(viewport.clientWidth - 90, x))}px`;
    ctxBar.style.top = `${Math.max(8, y)}px`;
  }

  function renderContextBar() {
    if (!ctxBar || !selectedItem) return;
    const kind = selectedItem.dataset.kind;
    let html = '';
    const swatches = kind === 'note' ? NOTE_SWATCHES : kind === 'shape' ? SHAPE_SWATCHES : null;
    if (swatches) {
      const curr = selectedItem.style.getPropertyValue('--c');
      html += swatches.map(sw => `<button type="button" class="ff-swatch" style="--sw:${sw}" data-sw="${sw}" aria-pressed="${curr === sw}" aria-label="Color"></button>`).join('');
      html += '<span class="ff-ctx-sep"></span>';
    }
    if (kind === 'note' || kind === 'text') {
      html += `<button type="button" class="ff-ctx-btn" data-ctx="edit">Edit</button>`;
    }
    html += `<button type="button" class="ff-ctx-btn ff-ctx-btn--danger" data-ctx="del">Delete</button>`;
    ctxBar.innerHTML = html;
    ctxBar.hidden = false;
    positionContextBar();
  }

  ctxBar?.addEventListener('click', e => {
    const sw = e.target.closest('[data-sw]');
    if (sw && selectedItem) {
      selectedItem.style.setProperty('--c', sw.dataset.sw);
      renderContextBar();
      saveState();
      return;
    }
    const act = e.target.closest('[data-ctx]')?.dataset.ctx;
    if (act === 'edit' && selectedItem) startEditing(selectedItem);
    if (act === 'del' && selectedItem) {
      selectedItem.remove();
      deselect();
      saveState();
    }
  });

  noteBtn?.addEventListener('click', () => {
    closePopovers();
    setPenMode(false);
    const c = centerWorldPoint();
    const el = makeNoteEl('New note', 'var(--n-yellow)', Math.round(c.x - 74), Math.round(c.y - 66));
    itemsLayer.appendChild(el);
    selectItem(el);
    startEditing(el);
    saveState();
  });

  textBtn?.addEventListener('click', () => {
    closePopovers();
    setPenMode(false);
    const c = centerWorldPoint();
    const el = makeTextEl('Text', Math.round(c.x - 50), Math.round(c.y - 16));
    itemsLayer.appendChild(el);
    selectItem(el);
    startEditing(el);
    saveState();
  });

  if (shapesPop) {
    shapesPop.innerHTML = SHAPES.map(s => `
      <button type="button" class="ff-shape-btn" data-shape="${s.id}" aria-label="${s.label}" title="${s.label}">
        <svg viewBox="0 0 24 24"><path d="${s.path}"/></svg>
      </button>
    `).join('');
    shapesPop.addEventListener('click', e => {
      const btn = e.target.closest('[data-shape]');
      if (!btn) return;
      const shape = SHAPES.find(s => s.id === btn.dataset.shape);
      if (!shape) return;
      const c = centerWorldPoint();
      const el = makeShapeEl(shape, 'var(--s-blue)', Math.round(c.x - 46), Math.round(c.y - 46));
      itemsLayer.appendChild(el);
      selectItem(el);
      closePopovers();
      saveState();
    });
  }

  shapeBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const open = shapeBtn.getAttribute('aria-expanded') === 'true';
    closePopovers();
    if (!open) {
      shapeBtn.setAttribute('aria-expanded', 'true');
      shapesPop.hidden = false;
    }
  });

  mediaBtn?.addEventListener('click', () => {
    closePopovers();
    setPenMode(false);
    fileInput?.click();
  });

  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const c = centerWorldPoint();
      const fig = document.createElement('figure');
      fig.className = 'ff-item ff-image';
      fig.dataset.kind = 'image';
      fig.style.left = `${Math.round(c.x - 95)}px`;
      fig.style.top = `${Math.round(c.y - 95)}px`;
      fig.style.width = '190px';
      fig.style.height = '210px';
      fig.innerHTML = `<img src="${reader.result}" alt=""><figcaption>${escapeHtml(file.name.replace(/\.[^.]+$/, ''))}</figcaption><span class="ff-handle" aria-hidden="true"></span>`;
      wireItem(fig, 'image');
      itemsLayer.appendChild(fig);
      selectItem(fig);
      saveState();
    };
    reader.readAsDataURL(file);
    fileInput.value = '';
  });

  function renderPenBar() {
    if (!penBar) return;
    penBar.innerHTML = PEN_COLORS.map(p => `
      <button type="button" class="ff-swatch" style="--sw:${p.color}" data-pen-color="${p.color}" aria-pressed="${!isEraser && penColor === p.color}" aria-label="${p.name}"></button>
    `).join('') + `<span class="ff-ctx-sep"></span><button type="button" class="ff-ctx-btn" data-pen-eraser aria-pressed="${isEraser}">Eraser</button>`;
  }

  function setPenMode(on) {
    isPen = on;
    penBtn?.setAttribute('aria-pressed', String(on));
    viewport.classList.toggle('is-pen', on && !isEraser);
    viewport.classList.toggle('is-eraser', on && isEraser);
    if (penBar) {
      penBar.hidden = !on;
      if (on) renderPenBar();
    }
    if (on) deselect();
  }

  penBtn?.addEventListener('click', () => {
    closePopovers();
    setPenMode(!isPen);
  });

  penBar?.addEventListener('click', e => {
    const sw = e.target.closest('[data-pen-color]');
    if (sw) {
      isEraser = false;
      penColor = sw.dataset.penColor;
      setPenMode(true);
      return;
    }
    if (e.target.closest('[data-pen-eraser]')) {
      isEraser = !isEraser;
      setPenMode(true);
    }
  });

  resetBtn?.addEventListener('click', e => {
    e.stopPropagation();
    const open = resetBtn.getAttribute('aria-expanded') === 'true';
    closePopovers();
    if (!open) {
      resetBtn.setAttribute('aria-expanded', 'true');
      resetPop.hidden = false;
    }
  });

  resetPop?.querySelector('[data-reset="cancel"]')?.addEventListener('click', closePopovers);
  resetPop?.querySelector('[data-reset="confirm"]')?.addEventListener('click', () => {
    renderBoard();
    saveState();
    closePopovers();
    if (tile.classList.contains('is-expanded')) fitBoard();
    else framePreview();
    showToast('Board reset');
  });

  function closePopovers() {
    if (shapesPop) shapesPop.hidden = true;
    if (resetPop) resetPop.hidden = true;
    shapeBtn?.setAttribute('aria-expanded', 'false');
    resetBtn?.setAttribute('aria-expanded', 'false');
  }

  document.addEventListener('click', e => {
    if (!tile.contains(e.target)) closePopovers();
  });

  function saveState() {
    const snap = { items: itemsLayer.innerHTML, strokes: strokesLayer.innerHTML };
    history = history.slice(0, historyIndex + 1);
    history.push(snap);
    if (history.length > maxHistory) history.shift();
    else historyIndex++;
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    if (undoBtn) undoBtn.disabled = historyIndex <= 0;
    if (redoBtn) redoBtn.disabled = historyIndex >= history.length - 1;
  }

  undoBtn?.addEventListener('click', () => {
    if (historyIndex <= 0) return;
    historyIndex--;
    restoreSnap(history[historyIndex]);
    showToast('Undone');
  });

  redoBtn?.addEventListener('click', () => {
    if (historyIndex >= history.length - 1) return;
    historyIndex++;
    restoreSnap(history[historyIndex]);
    showToast('Redone');
  });

  function restoreSnap(snap) {
    itemsLayer.innerHTML = snap.items;
    strokesLayer.innerHTML = snap.strokes;
    deselect();
    wireAllItems();
    updateHistoryButtons();
  }

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-on');
    setTimeout(() => toast.classList.remove('is-on'), 2000);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  window.addEventListener('resize', () => {
    if (tile.classList.contains('is-expanded')) fitBoard();
    else framePreview();
  });

  renderBoard();
  saveState();
  framePreview();
  requestAnimationFrame(framePreview);
}
