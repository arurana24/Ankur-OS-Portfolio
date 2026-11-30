// photobooth.js — Photo Booth modal with camera access and filters

import { getPortfolioData } from './data-store.js';

const PB_DATA = getPortfolioData().widgets?.photobooth || {};

const modal = document.querySelector('.pb-modal');
const launchers = document.querySelectorAll('.pb-launch');
const video = modal?.querySelector('.pb-video');
const effects = modal?.querySelectorAll('.pb-effect');
const shutter = modal?.querySelector('.pb-shutter');
const flipBtn = modal?.querySelector('.pb-flip');
const closeBtn = modal?.querySelector('.pb-close');

const FILTERS = PB_DATA.filters || [
  { id: 'none', label: 'Normal', filter: 'none' },
  { id: 'thermal', label: 'Thermal', filter: 'grayscale(1) contrast(1.4) sepia(1) hue-rotate(-30deg) saturate(5)' },
  { id: 'xray', label: 'X-Ray', filter: 'invert(1) grayscale(1) contrast(1.2)' },
  { id: 'popart', label: 'Pop Art', filter: 'saturate(3) contrast(1.6) hue-rotate(60deg)' },
];

let stream = null;
let facingMode = 'user';

async function openModal() {
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  await startCamera();
}

function closeModal() {
  if (!modal) return;
  stopCamera();
  modal.hidden = true;
  document.body.style.overflow = '';
}

async function startCamera() {
  if (stream) return;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    if (video) {
      video.srcObject = stream;
      await video.play();
    }
  } catch (e) {
    console.error('Camera access denied:', e);
    alert(PB_DATA.permissionAlert || 'Camera access is required for Photo Booth. Please allow camera permissions.');
  }
}

function stopCamera() {
  if (stream) {
    stream.getTracks().forEach(t => t.stop());
    stream = null;
  }
  if (video) video.srcObject = null;
}

function setFilter(filterVal) {
  const filter = FILTERS.find(f => f.filter === filterVal || f.id === filterVal);
  if (!filter) return;
  if (video) video.style.filter = filter.filter;
  effects?.forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.filter === filter.filter);
    btn.setAttribute('aria-label', filter.label);
  });
}

function takePhoto() {
  if (!video || !stream) return;
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.filter = video.style.filter || 'none';
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0);
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `photobooth-${Date.now()}.png`;
  link.href = dataUrl;
  link.click();
  URL.revokeObjectURL(dataUrl);
}

function flipCamera() {
  facingMode = facingMode === 'user' ? 'environment' : 'user';
  stopCamera();
  startCamera();
}

// Event listeners
launchers.forEach(btn => btn.addEventListener('click', openModal));
closeBtn?.addEventListener('click', closeModal);
shutter?.addEventListener('click', takePhoto);
flipBtn?.addEventListener('click', flipCamera);

effects?.forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

modal?.addEventListener('click', e => {
  if (!e.target.closest('.pb-window')) closeModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
  if (e.key === ' ' && modal && !modal.hidden) {
    e.preventDefault();
    takePhoto();
  }
});

// Cleanup on page unload
window.addEventListener('beforeunload', stopCamera);