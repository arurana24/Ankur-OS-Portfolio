// ==========================================================
// rearrange.js — Smooth iOS-style 2D pointer drag + FLIP grid rearrangement
// ==========================================================

import { readStorage, writeStorage } from './utils.js';
import { getPortfolioData } from './data-store.js';

const ORIGINAL_ORDER = getPortfolioData().widgetsOrder || [
  'tile--intro', 'tile--avatar', 'tile--office', 'tile--switcher',
  'tile--newsletter', 'tile--freeform', 'tile--photobooth', 'tile--photos',
  'tile--spotify', 'tile--books', 'tile--contact', 'tile--findmy',
  'tile--news', 'tile--shortcut'
];

function init() {
  const grid = document.querySelector('.grid');
  const editBtn = document.querySelector('.ra-edit');
  const bar = document.querySelector('.ra-bar');
  const resetBtn = bar?.querySelector('.ra-reset');
  const doneBtn = bar?.querySelector('.ra-done');

  if (!grid || !editBtn || !bar) return;

  const tiles = () => [...grid.querySelectorAll(':scope > .tile')];
  const tileKey = t => t.id || [...t.classList].find(c => c.startsWith('tile--'));

  let isEditing = false;
  let activeDrag = null;
  let lastSwapTime = 0;
  let scrollRaf = 0;

  function isDefaultOrder() {
    const current = tiles().map(tileKey);
    return ORIGINAL_ORDER.every((k, i) => current[i] === k);
  }

  function updateResetState() {
    if (resetBtn) resetBtn.disabled = isDefaultOrder();
  }

  // Restore saved layout on load
  try {
    const raw = readStorage('layout');
    if (raw) {
      const layout = JSON.parse(raw);
      if (Array.isArray(layout)) {
        layout
          .slice()
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .forEach(({ id }) => {
            if (!id) return;
            const tile = document.getElementById(id) || grid.querySelector(`.${id}`);
            if (tile) grid.appendChild(tile);
          });
      }
    }
  } catch {}

  function saveLayout() {
    const order = tiles().map((t, i) => ({ id: tileKey(t), order: i }));
    writeStorage('layout', JSON.stringify(order));
    updateResetState();
  }

  function animateFlip(moveFn, skipTile = null) {
    const list = tiles();
    const first = new Map();
    list.forEach(el => first.set(el, el.getBoundingClientRect()));

    moveFn();

    const moved = [];
    list.forEach(el => {
      if (el === skipTile) return;
      const a = first.get(el);
      const b = el.getBoundingClientRect();
      if (!a || !b) return;
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        el.style.transition = 'none';
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        moved.push(el);
      }
    });

    if (!moved.length) return;
    void grid.offsetWidth; // flush styles before animating

    moved.forEach(el => {
      el.style.transition = 'transform .26s cubic-bezier(.22, 1, .36, 1)';
      el.style.transform = '';
      el.addEventListener('transitionend', function clean(e) {
        if (e.propertyName === 'transform') {
          el.style.transition = '';
          el.removeEventListener('transitionend', clean);
        }
      });
    });
  }

  function enterEdit() {
    isEditing = true;
    document.body.classList.add('is-rearranging');
    grid.classList.add('is-editing');
    editBtn.hidden = true;
    bar.hidden = false;
    tiles().forEach((t, i) => {
      t.style.animationDelay = `${-((i * 73) % 320)}ms`;
    });
    updateResetState();
  }

  function exitEdit() {
    isEditing = false;
    document.body.classList.remove('is-rearranging');
    grid.classList.remove('is-editing');
    editBtn.hidden = false;
    bar.hidden = true;
    tiles().forEach(t => {
      t.style.animationDelay = '';
    });
    saveLayout();
  }

  editBtn.addEventListener('click', enterEdit);
  doneBtn?.addEventListener('click', exitEdit);

  resetBtn?.addEventListener('click', () => {
    animateFlip(() => {
      ORIGINAL_ORDER.forEach(id => {
        const tile = document.getElementById(id) || grid.querySelector(`.${id}`);
        if (tile) grid.appendChild(tile);
      });
    });
    writeStorage('layout', '');
    updateResetState();
    showToast('Board reset');
  });

  function showToast(msg) {
    const toast = document.querySelector('.toast');
    if (toast) {
      toast.textContent = msg;
      toast.hidden = false;
      setTimeout(() => { toast.hidden = true; }, 3000);
    }
  }

  // Prevent accidental link/button clicks & native HTML5 drag while in Edit mode
  grid.addEventListener('click', e => {
    if (!isEditing) return;
    if (e.target.closest('.tile')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  grid.addEventListener('dragstart', e => {
    if (isEditing) e.preventDefault();
  });

  // 2D hit-test: find which tile the pointer is over
  function findTargetTile(clientX, clientY, draggingTile) {
    const candidates = tiles().filter(t => t !== draggingTile);
    for (const t of candidates) {
      const r = t.getBoundingClientRect();
      if (
        clientX >= r.left + 6 &&
        clientX <= r.right - 6 &&
        clientY >= r.top + 6 &&
        clientY <= r.bottom - 6
      ) {
        return { tile: t, rect: r };
      }
    }
    return null;
  }

  function startGhost(drag, e) {
    const { tile, startRect } = drag;
    const ghost = tile.cloneNode(true);
    ghost.classList.remove('is-dragging', 'is-arriving');
    ghost.classList.add('ra-ghost');
    ghost.style.left = `${startRect.left}px`;
    ghost.style.top = `${startRect.top}px`;
    ghost.style.width = `${startRect.width}px`;
    ghost.style.height = `${startRect.height}px`;
    ghost.style.transform = 'translate3d(0, 0, 0) scale(1.03)';
    document.body.appendChild(ghost);

    // Sync canvas pixels if cloning Freeform board
    const srcCanvas = tile.querySelector('canvas');
    const dstCanvas = ghost.querySelector('canvas');
    if (srcCanvas && dstCanvas) {
      try { dstCanvas.getContext('2d')?.drawImage(srcCanvas, 0, 0); } catch {}
    }

    tile.classList.add('is-dragging');
    grid.classList.add('has-drag');
    drag.ghost = ghost;
    drag.started = true;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    moveGhost(drag, e);
    startAutoScroll();
  }

  function trySwapAt(clientX, clientY) {
    if (!activeDrag || !activeDrag.started) return;
    const now = performance.now();
    if (now - lastSwapTime < 140) return;

    const hit = findTargetTile(clientX, clientY, activeDrag.tile);
    if (!hit) return;

    const list = tiles();
    const fromIdx = list.indexOf(activeDrag.tile);
    const toIdx = list.indexOf(hit.tile);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

    lastSwapTime = now;
    animateFlip(() => {
      if (fromIdx < toIdx) {
        grid.insertBefore(activeDrag.tile, hit.tile.nextSibling);
      } else {
        grid.insertBefore(activeDrag.tile, hit.tile);
      }
    }, activeDrag.tile);
  }

  function startAutoScroll() {
    if (scrollRaf) return;
    const EDGE = 90;
    const MAX_SPEED = 16;

    function step() {
      if (!activeDrag || !activeDrag.started) {
        scrollRaf = 0;
        return;
      }
      const y = activeDrag.lastY;
      const vh = window.innerHeight;
      let vy = 0;
      if (y < EDGE) {
        vy = -Math.pow(1 - Math.max(0, y) / EDGE, 1.4) * MAX_SPEED;
      } else if (y > vh - EDGE) {
        vy = Math.pow(1 - Math.max(0, vh - y) / EDGE, 1.4) * MAX_SPEED;
      }
      if (Math.abs(vy) > 0.4) {
        window.scrollBy(0, vy);
        trySwapAt(activeDrag.lastX, activeDrag.lastY);
      }
      scrollRaf = requestAnimationFrame(step);
    }

    scrollRaf = requestAnimationFrame(step);
  }

  function moveGhost(drag, e) {
    if (!drag.ghost) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    drag.ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.03)`;
  }

  grid.addEventListener('pointerdown', e => {
    if (!isEditing || e.button > 0) return;
    const tile = e.target.closest('.tile');
    if (!tile || !grid.contains(tile)) return;

    activeDrag = {
      tile,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      startRect: tile.getBoundingClientRect(),
      started: false,
      ghost: null
    };
  });

  window.addEventListener('pointermove', e => {
    if (!activeDrag || e.pointerId !== activeDrag.pointerId) return;
    activeDrag.lastX = e.clientX;
    activeDrag.lastY = e.clientY;

    if (!activeDrag.started) {
      const dist = Math.hypot(e.clientX - activeDrag.startX, e.clientY - activeDrag.startY);
      if (dist < 5) return;
      startGhost(activeDrag, e);
    } else {
      moveGhost(activeDrag, e);
    }

    trySwapAt(e.clientX, e.clientY);
  });

  function finishDrag(e) {
    if (!activeDrag || (e && e.pointerId !== activeDrag.pointerId)) return;
    const drag = activeDrag;
    activeDrag = null;
    if (scrollRaf) {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = 0;
    }

    if (!drag.started || !drag.ghost) return;

    const endRect = drag.tile.getBoundingClientRect();
    const dx = endRect.left - drag.startRect.left;
    const dy = endRect.top - drag.startRect.top;

    drag.ghost.style.transition = 'transform .2s cubic-bezier(.22, 1, .36, 1), box-shadow .2s ease';
    drag.ghost.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1)`;
    drag.ghost.style.boxShadow = 'none';

    const cleanup = () => {
      drag.ghost?.remove();
      drag.tile.classList.remove('is-dragging');
      grid.classList.remove('has-drag');
      saveLayout();
    };

    drag.ghost.addEventListener('transitionend', cleanup, { once: true });
    setTimeout(cleanup, 230);
  }

  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
}

init();
