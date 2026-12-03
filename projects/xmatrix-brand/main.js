const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const wordmark = document.querySelector('.wordmark-reveal');
const replay = document.querySelector('[data-replay]');

function syncReplay() {
  replay.hidden = motionPreference.matches;
}

replay.addEventListener('click', () => {
  wordmark.removeAttribute('data-playing');
  // Restart the slide and its reveal mask on the same frame.
  wordmark.getBoundingClientRect();
  wordmark.setAttribute('data-playing', '');
});
const root = document.documentElement;
const hero = document.querySelector('.hero-center');
const heroFrame = document.querySelector('.hero-field');
const depthLayers = [...document.querySelectorAll('[data-depth-frame]')].map(frame => {
  const layer = frame.querySelector('[data-depth-layer]');
  return { frame, layer, distance: Number(layer.dataset.depthLayer) };
});
let pendingFrame = 0;

function updateDepth() {
  pendingFrame = 0;
  if (motionPreference.matches) return;

  const viewport = root.clientHeight;
  const strength = root.clientWidth < 690 ? .64 : 1;
  const heroBounds = heroFrame.getBoundingClientRect();
  const heroOffset = Math.min(heroBounds.height * .22, Math.max(0, window.scrollY) * .32) * strength;

  // Measure the stationary cards first. The artwork moves independently of them.
  const positions = depthLayers.flatMap(({frame, layer, distance}) => {
    const bounds = frame.getBoundingClientRect();
    if (bounds.bottom < 0 || bounds.top > viewport) return [];
    const progress = (viewport - bounds.top) / (viewport + bounds.height);
    return [{layer, shift: (progress * 2 - 1) * distance * strength}];
  });

  if (heroBounds.bottom > 0) hero.style.setProperty('--layer-shift', heroOffset.toFixed(2) + 'px');
  for (const {layer, shift} of positions) {
    layer.style.setProperty('--layer-shift', shift.toFixed(2) + 'px');
  }
}

function requestDepth() {
  if (!pendingFrame && !motionPreference.matches) pendingFrame = requestAnimationFrame(updateDepth);
}

if ('IntersectionObserver' in window) {
  const appear = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('entered');
      appear.unobserve(entry.target);
    }
  }, { threshold: .08 });
  document.querySelectorAll('[data-enter]').forEach(item => appear.observe(item));
  root.setAttribute('data-entry-ready', '');
}

function syncMotion() {
  syncReplay();
  root.toggleAttribute('data-motion-on', !motionPreference.matches);
  requestDepth();
}

window.addEventListener('scroll', requestDepth, {passive: true});
window.addEventListener('resize', requestDepth);
window.addEventListener('pageshow', requestDepth);
motionPreference.addEventListener('change', syncMotion);
syncMotion();

const dialog = document.querySelector('.viewer');
const dialogTitle = document.querySelector('#viewer-title');
const dialogArt = dialog.querySelector('.viewer-scroll img');
const dialogScroll = dialog.querySelector('.viewer-scroll');
const previous = dialog.querySelector('[data-gallery-prev]');
const next = dialog.querySelector('[data-gallery-next]');
const galleryItems = [...document.querySelectorAll('[data-gallery]')];
const drafts = galleryItems.filter(link => link.dataset.gallery === 'draft');
let trigger;
let draftIndex = -1;

function showArtwork(link) {
  draftIndex = drafts.indexOf(link);
  const browsingDrafts = draftIndex !== -1;
  previous.hidden = next.hidden = !browsingDrafts;
  dialog.dataset.format = link.dataset.gallery;
  dialogTitle.textContent = link.dataset.title;
  dialogArt.alt = link.dataset.title;
  dialogArt.src = link.href;
  dialogScroll.scrollTop = 0;
}

function moveDraft(delta) {
  if (draftIndex === -1) return;
  const index = (draftIndex + delta + drafts.length) % drafts.length;
  showArtwork(drafts[index]);
}

if (typeof dialog.showModal === 'function') {
  for (const link of galleryItems) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      showArtwork(link);
      dialog.showModal();
      dialogScroll.scrollTop = 0;
    });
  }
  previous.addEventListener('click', () => moveDraft(-1));
  next.addEventListener('click', () => moveDraft(1));
  dialog.addEventListener('keydown', event => {
    if (draftIndex === -1) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveDraft(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => trigger?.focus({preventScroll: true}));
}
