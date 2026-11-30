// ==========================================================
// switcher.js — App switcher tile (macOS Cmd+Tab style)
// ==========================================================

const tiles = document.querySelectorAll('.tile--switcher');
tiles.forEach(setUp);

function setUp(tile) {
  const dockBtns = tile.querySelectorAll('.sw-app');
  const panels = tile.querySelectorAll('.sw-panel');
  const cardsBox = tile.querySelector('.sw-cards');
  const label = tile.querySelector('.sw-label-name');
  const labelIcon = tile.querySelector('.sw-label-icon');

  function activate(btn) {
    if (!btn) return;
    const app = btn.dataset.app;
    dockBtns.forEach(b => {
      b.classList.toggle('is-active', b === btn);
      b.setAttribute('aria-pressed', b === btn);
    });
    panels.forEach(p => p.classList.toggle('is-active', p.dataset.app === app));
    if (label) label.textContent = btn.getAttribute('aria-label');
    const btnImg = btn.querySelector('img');
    if (labelIcon && btnImg) labelIcon.src = btnImg.getAttribute('src');
    if (cardsBox) {
      const rect = btn.getBoundingClientRect();
      const cardsRect = cardsBox.getBoundingClientRect();
      const x = rect.left + rect.width / 2 - cardsRect.left;
      cardsBox.style.setProperty('--caret-x', `${x}px`);
    }
  }

  const dock = tile.querySelector('.sw-dock');

  // Switch on click, cursor hover/slide, or keyboard focus
  dockBtns.forEach(btn => {
    btn.addEventListener('click', () => activate(btn));
    btn.addEventListener('mouseenter', () => activate(btn));
    btn.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch') activate(btn);
    });
    btn.addEventListener('focus', () => activate(btn));

    // Keyboard
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const idx = [...dockBtns].indexOf(btn);
        const next = e.key === 'ArrowRight' ? (idx + 1) % dockBtns.length : (idx - 1 + dockBtns.length) % dockBtns.length;
        dockBtns[next].focus();
      }
    });
  });

  dock?.addEventListener('mousemove', e => {
    const btn = e.target.closest('.sw-app');
    if (btn && !btn.classList.contains('is-active')) activate(btn);
  });

  // Initial caret position
  activate(tile.querySelector('.sw-app.is-active'));
}