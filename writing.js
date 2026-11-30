// Writing page: filter case studies by topic chips + Copy link button on case study pages

const chips = document.querySelectorAll('.wr-chip[data-topic]');
const hero = document.querySelector('.wr-hero');
const cards = document.querySelectorAll('.wr-card');
const quote = document.querySelector('.wr-quote');
const rows = document.querySelectorAll('.wr-row');
const years = document.querySelectorAll('.wr-year');

function matchesTopic(el, topic, all) {
  if (all) return true;
  const raw = (el.dataset.topics || el.dataset.topic || el.querySelector('.label')?.textContent || '').toLowerCase();
  return raw.split(/\s+/).includes(topic) || raw.includes(topic);
}

chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
    const topic = chip.dataset.topic;
    const all = topic === 'all';

    if (hero) hero.hidden = !matchesTopic(hero, topic, all);
    cards.forEach(card => { card.hidden = !matchesTopic(card, topic, all); });
    if (quote) quote.hidden = !matchesTopic(quote, topic, all);
    rows.forEach(row => { row.hidden = !matchesTopic(row, topic, all); });

    years.forEach(year => {
      const visibleRows = year.querySelectorAll('.wr-row:not([hidden])');
      year.hidden = visibleRows.length === 0;
    });
  });
});

// Copy link button on individual case study pages
const copyBtn = document.querySelector('.wr-copy');
if (copyBtn) {
  copyBtn.classList.add('is-ready');
  copyBtn.addEventListener('click', async () => {
    const label = copyBtn.querySelector('span') || copyBtn;
    const orig = label.textContent;
    try {
      await navigator.clipboard.writeText(window.location.href);
      label.textContent = 'Copied!';
    } catch {
      label.textContent = 'Link ready';
    }
    setTimeout(() => { label.textContent = orig; }, 2000);
  });
}
