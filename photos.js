// ==========================================================
// photos.js — Photos tile: Apple Photos style slideshow
// ==========================================================

const tiles = document.querySelectorAll('.tile--photos');
tiles.forEach(setUp);

function setUp(tile) {
  const slides = tile.querySelectorAll('.ph-slide');
  const nextBtn = tile.querySelector('.ph-next');
  const infoBtn = tile.querySelector('.ph-info-button');
  const infoPanel = tile.querySelector('.ph-info');
  const dots = tile.querySelector('.ph-dots');
  const infoDate = tile.querySelector('.ph-info-date');
  const infoDevice = tile.querySelector('.ph-info-device');
  const infoLens = tile.querySelector('.ph-info-lens');
  const infoMp = tile.querySelector('.ph-info-mp');

  let current = 0;
  let interval = null;

  // Create dots
  if (dots && slides.length) {
    dots.innerHTML = '';
    slides.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.classList.toggle('is-active', i === 0);
      dots.appendChild(dot);
    });
  }

  function showSlide(index) {
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      if (active) {
        const img = slide.querySelector('img[data-src]');
        if (img) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
      }
    });
    if (dots) {
      dots.querySelectorAll('span').forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
      });
    }
    current = index;
    updateInfoPanel();
  }

  function updateInfoPanel() {
    const slide = slides[current];
    if (!slide) return;
    const device = slide.dataset.device;
    const lens = slide.dataset.lens;
    const mp = slide.dataset.mp;
    const date = slide.dataset.date;
    if (infoDate) infoDate.textContent = date ? new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
    if (infoDevice) { infoDevice.textContent = device || ''; infoDevice.hidden = !device; }
    if (infoLens) { infoLens.textContent = lens || ''; infoLens.hidden = !lens; }
    if (infoMp) { infoMp.textContent = mp ? `${mp} MP` : ''; infoMp.hidden = !mp; }
  }

  function nextSlide() {
    showSlide((current + 1) % slides.length);
  }

  // Auto-advance
  function startInterval() {
    interval = setInterval(nextSlide, 5000);
  }
  function stopInterval() {
    clearInterval(interval);
    interval = null;
  }

  nextBtn?.addEventListener('click', () => {
    nextSlide();
    stopInterval();
    startInterval();
  });

  infoBtn?.addEventListener('click', () => {
    const expanded = infoBtn.getAttribute('aria-expanded') === 'true';
    infoBtn.setAttribute('aria-expanded', String(!expanded));
    infoPanel.hidden = expanded;
    tile.classList.toggle('is-showing-info', !expanded);
  });

  // Click dot
  dots?.addEventListener('click', e => {
    const dot = e.target.closest('span');
    if (!dot) return;
    const index = [...dots.children].indexOf(dot);
    showSlide(index);
    stopInterval();
    startInterval();
  });

  // Keyboard
  tile.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') nextSlide();
    else if (e.key === 'ArrowLeft') showSlide((current - 1 + slides.length) % slides.length);
  });

  // Pause on hover
  tile.addEventListener('mouseenter', stopInterval);
  tile.addEventListener('mouseleave', startInterval);

  // Load images lazily
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        observer.unobserve(img);
      }
    });
  });
  tile.querySelectorAll('img[data-src]').forEach(img => observer.observe(img));

  startInterval();
  updateInfoPanel();
}