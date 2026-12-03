'use strict';
(() => {
  const timing = document.querySelector('.timing-study');
  const controls = timing.querySelectorAll('button[data-phase]');
  const caption = timing.querySelector('figcaption');
  for (const button of controls) {
    button.addEventListener('click', () => {
      const phase = button.dataset.phase;
      timing.dataset.phase = phase;
      for (const control of controls) control.setAttribute('aria-pressed', String(control === button));
      caption.textContent = phase === 'early' ? '校准后，在寻访前就能拿到这句反馈。' : '原流程，首批真实简历递交后才听到这句反馈。';
    });
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sections = document.querySelectorAll('.hero-scene, .sample-viewer, .handoff-plate');
  const visible = new Set();
  let frame = 0;
  function paint() {
    frame = 0;
    if (reduced.matches) return;
    const height = window.innerHeight;
    for (const section of visible) {
      const box = section.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (height - box.top) / (height + box.height)));
      section.style.setProperty('--travel', progress.toFixed(4));
    }
  }
  function requestPaint() {
    if (!frame && !reduced.matches) frame = requestAnimationFrame(paint);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    requestPaint();
  }, {rootMargin: '12% 0px'});
  sections.forEach(section => observer.observe(section));
  window.addEventListener('scroll', requestPaint, {passive:true});
  window.addEventListener('resize', requestPaint);
  reduced.addEventListener('change', requestPaint);
})();
