// ==========================================================
// contact.js — Contact tile: copy email button
// ==========================================================

import { getPortfolioData } from './data-store.js';

const tiles = document.querySelectorAll('.tile--contact');
tiles.forEach(setUp);

function setUp(tile) {
  const copyBtn = tile.querySelector('.ct-copy');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', async () => {
    const email = tile.querySelector('.ct-field-value')?.textContent?.trim()
      || getPortfolioData().widgets?.contact?.email
      || 'dhatwaliaankur5@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.classList.add('is-copied');
      setTimeout(() => copyBtn.classList.remove('is-copied'), 2000);
    } catch {
      // Fallback: show the email
      alert(email);
    }
  });
}