// ==========================================================
// glass.js — Liquid Glass toggle (in Spotlight)
// ==========================================================

import { readStorage, writeStorage } from './utils.js';

const root = document.documentElement;
const glassKey = 'glass';

function apply(enabled) {
  root.dataset.glass = enabled ? 'on' : null;
  // Regenerate SVG filters for the new glass state
  generateLenses();
}

function generateLenses() {
  const enabled = root.dataset.glass === 'on';
  const controls = document.querySelectorAll('[data-glass-lens]');
  controls.forEach(el => {
    if (!enabled) {
      el.removeAttribute('data-glass-lens');
      return;
    }
    const rect = el.getBoundingClientRect();
    const filterId = `lg-lens-${Math.random().toString(36).slice(2)}`;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:absolute;width:0;height:0';
    svg.innerHTML = `
      <defs>
        <filter id="${filterId}" x="-50%" y="-50%" width="200%" height="200%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="8" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
    `;
    document.body.appendChild(svg);
    el.dataset.glassLens = filterId;
    el.style.setProperty('--lg-lens', `url(#${filterId})`);
  });
}

// Check saved preference
const saved = readStorage(glassKey);
if (saved === 'on') root.dataset.glass = 'on';

// Generate lenses on load
if (root.dataset.glass === 'on') {
  document.addEventListener('DOMContentLoaded', generateLenses);
  window.addEventListener('resize', generateLenses);
}

// Expose for Spotlight
export function toggleGlass() {
  const enabled = root.dataset.glass !== 'on';
  writeStorage(glassKey, enabled ? 'on' : 'off');
  apply(enabled);
}