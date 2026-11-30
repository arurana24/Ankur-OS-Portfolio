// ==========================================================
// theme.js — Light/dark switch
// ==========================================================

import { crossFade, readStorage, writeStorage } from './utils.js';

const root = document.documentElement;
const button = document.querySelector('.theme-toggle');
const deviceDark = window.matchMedia('(prefers-color-scheme: dark)');
const phoneQuery = window.matchMedia('(max-width: 640px)');

const savedTheme = () => readStorage('theme');

let fade = null;
let fading = false;

function apply(theme, { animate = false } = {}) {
  const change = () => {
    root.dataset.theme = theme;
    button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  };
  if (!animate || phoneQuery.matches) return change();
  fade?.skipTransition();   // clicked again mid-fade: finish that one straight away
  const thisFade = fade = crossFade(change);
  if (!thisFade) return;    // (no fade here: it has simply switched)
  fading = true;
  thisFade.finished.catch(() => {}).then(() => { if (fade === thisFade) fading = false; });
}

function toggle() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  writeStorage('theme', next);   // if storage is blocked it still switches, just isn't remembered
  apply(next, { animate: true });
}

if (button) {
  button.addEventListener('click', toggle);

  // While the fade is playing, the browser sends clicks to the page itself rather than to the
  // button under the pointer. So a click that lands on the button's spot mid-fade counts too:
  // pressing the switch quickly several times always ends on the theme you'd expect.
  document.addEventListener('click', event => {
    if (!fading || event.target.closest?.('.theme-toggle')) return;
    const box = button.getBoundingClientRect();
    if (event.clientX >= box.left && event.clientX <= box.right &&
        event.clientY >= box.top && event.clientY <= box.bottom) toggle();
  });

  // Until the visitor picks a theme, follow the device if it changes (e.g. automatic dark mode at sunset)
  deviceDark.addEventListener('change', event => {
    if (!savedTheme()) apply(event.matches ? 'dark' : 'light', { animate: true });
  });

  apply(root.dataset.theme || 'light');

  // On phones there isn't room for a separate button beside a centred nav, so the
  // button moves inside the nav pill (styled by `.nav .theme-toggle` in styles.css),
  // and back out to its own corner if the window is widened.
  const nav = document.querySelector('.nav');
  const place = () => {
    if (phoneQuery.matches) {
      if (button.parentElement !== nav || nav.firstElementChild !== button) nav.prepend(button);
    } else if (button.parentElement !== nav.parentElement || nav.nextElementSibling !== button) {
      nav.after(button);
    }
  };
  if (nav) {
    place();
    phoneQuery.addEventListener('change', place);
  }
}