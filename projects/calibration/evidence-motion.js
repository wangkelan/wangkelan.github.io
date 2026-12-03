'use strict';
(() => {
  const track = document.querySelector('.evidence-track');
  const field = track.querySelector('.proof-field');
  const paper = track.querySelector('.reading-document');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let top = 0;
  let travel = 0;
  let narrow = false;
  let previous = -1;
  const clamp = n => Math.max(0, Math.min(1, n));
  function ease(value, from, to) {
    const t = clamp((value - from) / (to - from));
    return t * t * (3 - 2 * t);
  }
  function paint() {
    frame = 0;
    if (!track.hasAttribute('data-pinned')) return;
    const progress = clamp((top - track.getBoundingClientRect().top) / travel);
    if (progress === previous) return;
    previous = progress;
    const work = ease(progress, .05, .19);
    const personal = ease(progress, .42, .55);
    const note = ease(progress, .75, .84);
    const zoom = .91 + (narrow ? .105 : .19) * work;
    const pan = (narrow ? 14 : 28) * work - (narrow ? 36 : 68) * personal;
    paper.style.setProperty('--zoom', zoom.toFixed(4));
    paper.style.setProperty('--pan', pan.toFixed(2) + 'px');
    paper.style.setProperty('--work-focus', (work * (1 - personal)).toFixed(3));
    paper.style.setProperty('--personal-focus', personal.toFixed(3));
    paper.style.setProperty('--work-ink', (work * 100).toFixed(1) + '%');
    paper.style.setProperty('--personal-ink', (personal * 100).toFixed(1) + '%');
    paper.style.setProperty('--note', note.toFixed(3));
  }
  function requestPaint() { if (!frame) frame = requestAnimationFrame(paint); }
  function measure() {
    previous = -1;
    const header = document.querySelector('header').offsetHeight;
    const room = window.innerHeight - header;
    // A short or zoomed viewport can always read the same paper in normal flow.
    const fits = !calm.matches && room >= 520 && paper.offsetHeight * 1.10 + 58 <= Math.min(840, room - 12);
    track.toggleAttribute('data-pinned', fits);
    if (!fits) return;
    top = parseFloat(getComputedStyle(track).getPropertyValue('--pin-top'));
    narrow = window.matchMedia('(max-width: 760px)').matches;
    travel = Math.max(1, track.offsetHeight - field.offsetHeight);
    paint();
  }
  window.addEventListener('scroll', requestPaint, {passive:true});
  window.addEventListener('resize', measure);
  calm.addEventListener('change', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(paper);
  document.fonts.ready.then(measure);
  measure();
})();