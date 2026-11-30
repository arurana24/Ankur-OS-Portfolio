// ==========================================================
// findmy.js — Real Apple Maps Chandigarh: smooth GPU road-following motion
// ==========================================================

import { getPortfolioData } from './data-store.js';

const WAYPOINTS = getPortfolioData().widgets?.findmy?.waypoints || [
  { x: 0.431, y: 0.500, label: 'Chandigarh Golf Club' }
];

function init() {
  const tiles = document.querySelectorAll('.tile--findmy');
  tiles.forEach(setUp);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

function setUp(tile) {
  const map = tile.querySelector('.fm-map-img');
  const person = tile.querySelector('.fm-person');
  const statusEl = tile.querySelector('.fm-status');
  const zoomInBtn = tile.querySelector('.fm-zoom-in');
  const zoomOutBtn = tile.querySelector('.fm-zoom-out');
  const compassBtn = tile.querySelector('.fm-compass');

  if (!map || !person || !WAYPOINTS.length) return;

  let segmentIndex = 0;
  let segmentProgress = 0;
  let zoom = 1;
  let currentX = WAYPOINTS[0].x;
  let currentY = WAYPOINTS[0].y;
  let lastTime = performance.now();

  function applyTransform() {
    const w = tile.clientWidth || 300;
    const h = tile.clientHeight || 300;
    const px = w * (0.5 + (currentX - 0.5) * zoom);
    const py = h * (0.5 + (currentY - 0.5) * zoom);
    // GPU sub-pixel translate3d eliminates 1px layout shivering
    person.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
    map.style.transform = zoom > 1 ? `scale(${zoom})` : '';
  }

  function tick(now) {
    const dt = Math.max(0.001, Math.min(0.05, (now - lastTime) / 1000));
    lastTime = now;

    const a = WAYPOINTS[segmentIndex];
    const b = WAYPOINTS[(segmentIndex + 1) % WAYPOINTS.length];
    const dist = Math.hypot(b.x - a.x, b.y - a.y) || 0.05;
    const speed = 0.030;
    segmentProgress += (speed * dt) / dist;

    if (segmentProgress >= 1) {
      segmentProgress = 0;
      segmentIndex = (segmentIndex + 1) % WAYPOINTS.length;
      if (statusEl) statusEl.textContent = WAYPOINTS[segmentIndex].label;
    }

    const curA = WAYPOINTS[segmentIndex];
    const curB = WAYPOINTS[(segmentIndex + 1) % WAYPOINTS.length];
    currentX = curA.x + (curB.x - curA.x) * segmentProgress;
    currentY = curA.y + (curB.y - curA.y) * segmentProgress;
    applyTransform();

    requestAnimationFrame(tick);
  }

  zoomInBtn?.addEventListener('click', () => {
    zoom = Math.min(1.5, +(zoom + 0.25).toFixed(2));
    applyTransform();
  });

  zoomOutBtn?.addEventListener('click', () => {
    zoom = Math.max(1, +(zoom - 0.25).toFixed(2));
    applyTransform();
  });

  compassBtn?.addEventListener('click', () => {
    zoom = 1;
    applyTransform();
  });

  window.addEventListener('resize', applyTransform);
  if (statusEl) statusEl.textContent = WAYPOINTS[0].label;
  applyTransform();
  requestAnimationFrame(tick);
}
