// ==========================================================
// officehours.js — Office hours tile: Calendar "Up Next" widget
// ==========================================================

import { getPortfolioData } from './data-store.js';

const OFFICE_DATA = getPortfolioData().widgets?.office || {};

const tiles = document.querySelectorAll('.tile--office');
tiles.forEach(setUp);

function setUp(tile) {
  const calendly = tile.dataset.calendly || OFFICE_DATA.calendlyUrl || 'https://calendly.com/dhatwaliaankur5/30min';
  const openEvent = tile.querySelector('.ch-event--open');
  const slotBtn = openEvent?.querySelector('.ch-slot');
  const daysBox = tile.querySelector('.ch-days');
  const daysInner = daysBox?.querySelector('.ch-days-inner');
  const arrowEl = tile.querySelector('.ch-head .arrow');

  // Weekday + date (weekdays only: roll Sat/Sun forward to Monday)
  const displayDate = new Date();
  while (displayDate.getDay() === 0 || displayDate.getDay() === 6) {
    displayDate.setDate(displayDate.getDate() + 1);
  }
  const weekday = displayDate.toLocaleDateString(undefined, { weekday: 'long' });
  const date = displayDate.getDate();
  tile.querySelector('.ch-weekday').textContent = weekday;
  tile.querySelector('.ch-date').textContent = date;
  tile.querySelector('.ch-date').hidden = false;

  function openCalendly(dayStr) {
    const url = dayStr ? `${calendly}?date=${encodeURIComponent(dayStr)}` : calendly;
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  if (arrowEl) {
    arrowEl.style.cursor = 'pointer';
    arrowEl.setAttribute('title', OFFICE_DATA.tooltip || 'Book 30 min on Calendly');
    arrowEl.addEventListener('click', e => {
      e.stopPropagation();
      openCalendly();
    });
  }

  // Build the weekday-only picker
  if (slotBtn && daysBox && daysInner) {
    // Next 3 weekdays (Mon-Fri only)
    const days = [];
    const d = new Date();
    while (days.length < 3) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) days.push(new Date(d));
    }
    daysInner.innerHTML = days.map(day => {
      const name = day.toLocaleDateString(undefined, { weekday: 'short' });
      const num = day.getDate();
      return `<button type="button" class="ch-day" data-day="${day.toISOString().split('T')[0]}"><span class="ch-day-name">${name}</span><span class="ch-day-num">${num}</span></button>`;
    }).join('');

    // Open weekday picker
    slotBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (tile.classList.contains('is-sent')) {
        openCalendly();
        return;
      }
      tile.classList.add('is-open');
      slotBtn.setAttribute('aria-expanded', 'true');
      daysBox.removeAttribute('inert');
    });

    // Pick a weekday -> open Calendly directly for that date
    daysInner.addEventListener('click', e => {
      const btn = e.target.closest('.ch-day');
      if (!btn) return;
      e.stopPropagation();
      const day = btn.dataset.day;
      tile.classList.add('is-sent');
      tile.classList.remove('is-open');
      slotBtn.setAttribute('aria-expanded', 'false');
      daysBox.setAttribute('inert', '');
      openCalendly(day);
    });

    // Close on outside click
    document.addEventListener('click', e => {
      if (!tile.classList.contains('is-open')) return;
      if (!tile.contains(e.target)) {
        tile.classList.remove('is-open');
        slotBtn.setAttribute('aria-expanded', 'false');
        daysBox.setAttribute('inert', '');
      }
    });

    // Keyboard
    slotBtn.addEventListener('keydown', e => {
      if (e.key === 'Escape' && tile.classList.contains('is-open')) {
        tile.classList.remove('is-open');
        slotBtn.setAttribute('aria-expanded', 'false');
        daysBox.setAttribute('inert', '');
      }
    });
  }

  // Clicking the calendar header or tile opens Calendly directly
  tile.querySelector('.ch-head')?.addEventListener('click', e => {
    e.stopPropagation();
    openCalendly();
  });

  tile.addEventListener('click', e => {
    if (tile.classList.contains('is-picking')) return;
    if (e.target.closest('.ch-slot') || e.target.closest('.ch-days')) return;
    openCalendly();
  });

  // Keyboard accessibility
  tile.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openCalendly();
    }
  });
}