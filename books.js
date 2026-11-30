// ==========================================================
// books.js — Books tile: hover effects on covers
// ==========================================================

const tiles = document.querySelectorAll('.tile--books');
tiles.forEach(tile => {
  const covers = tile.querySelectorAll('.bk-tile-cover');
  covers.forEach((cover, i) => {
    cover.style.transitionDelay = `${i * 40}ms`;
  });
});