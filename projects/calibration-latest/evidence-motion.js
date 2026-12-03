'use strict';

(() => {
  const reel = document.querySelector('.opening-reel');
  const slot = document.querySelector('.composer-space');
  const composerTrack = slot.querySelector('.composer-track');
  const main = slot.closest('main');
  const mast = document.querySelector('header');
  const wordmark = mast.querySelector('.wordmark');
  const menu = mast.querySelector('.menu-toggle');
  const tour = document.querySelector('.tour-captions');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const resumeConsole = document.querySelector('#sample-assembly .review-console');
  const decisionCard = resumeConsole.querySelector('.console-outcome');
  const deviceStory = document.querySelector('.device-story');
  const deviceStage = deviceStory.querySelector('.device-stage');
  const phone = deviceStory.querySelector('.mobile-device-stage');
  const desktopScene = deviceStory.querySelector('.calibration-handoff');
  const phoneScene = deviceStory.querySelector('.mobile-showcase');
  const desktopViewport = matchMedia('(min-width: 741px) and (min-height: 540px)');
  const ending = document.querySelector('.case-ending');
  let endingOffset;
  let crop;
  let progress = null;
  let previousTime = 0;
  let frame = 0;
  let pinTop = 0;

  function phase(value, start, end) {
    const t = Math.min(1, Math.max(0, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }

  // The demonstrations have their own clock. Stopping the wheel leaves the
  // composition in place while the visible product operation finishes.
  if ('IntersectionObserver' in window) {
    const scenes = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= .18) entry.target.setAttribute('data-playing','');
        else if (!entry.isIntersecting) entry.target.removeAttribute('data-playing');
      }
    }, {threshold:[0,.18]});
    tour.classList.add('motion-ready');
    tour.querySelectorAll('.tour-panel').forEach(panel => scenes.observe(panel));

    const results = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-shown', '');
          results.unobserve(entry.target);
        }
      }
    }, {threshold: .25});
    document.querySelectorAll('.score-profile, .handoff-figure').forEach(panel => results.observe(panel));
  }

  function paint() {
    frame = 0;
    const view = window.innerHeight;
    const scene = reel.getBoundingClientRect();
    const aperture = phase(view - scene.top, view * .13, view);
    reel.style.setProperty('--unfold', calm.matches ? '1' : aperture.toFixed(4));
    mast.toggleAttribute('data-over-reel', !calm.matches && scene.top <= 1 && scene.bottom >= pinTop);
    paintResume(view);
    paintMobile();
    if (!calm.matches) {
      const offset = Math.max(0, Math.min(view, ending.getBoundingClientRect().top));
      if (offset !== endingOffset) {
        endingOffset = offset;
        ending.style.setProperty('--ending-offset', -offset + 'px');
      }
    }
  }

  function measureDevices() {
    const animate = desktopViewport.matches && !calm.matches;
    deviceStory.style.setProperty('--device-page-width', document.documentElement.clientWidth + 'px');
    deviceStory.toggleAttribute('data-scrub', animate);
    progress = null;
    if (!animate) {
      crop = null;
      deviceStage.removeAttribute('style');
      desktopScene.removeAttribute('aria-hidden');
      phoneScene.removeAttribute('aria-hidden');
      return;
    }
    // The reference closes the previous desktop surface around a stationary phone.
    const halfWidth = phone.offsetWidth / 2 - 2;
    const halfHeight = phone.offsetHeight / 2 - 2;
    crop = {
      top: phone.offsetTop - halfHeight, bottom: deviceStage.clientHeight - phone.offsetTop - halfHeight,
      left: phone.offsetLeft - halfWidth, right: deviceStage.clientWidth - phone.offsetLeft - halfWidth,
      radius: phone.offsetWidth * .16, height: phone.offsetHeight,
      travel: deviceStory.offsetHeight - deviceStage.offsetHeight,
    };
  }

  function paintMobile() {
    if (!crop) return;
    const top = deviceStory.getBoundingClientRect().top;
    const target = Math.max(0, Math.min(1, (pinTop - top) / crop.travel));
    if (progress === target) return;
    const now = performance.now();
    const dt = Math.max(1, Math.min(now - previousTime, 64));
    previousTime = now;
    // Soften coarse wheel steps, but settle immediately on load, resize or anchor jumps.
    if (progress === null || Math.abs(target - progress) > .55) progress = target;
    else progress += (target - progress) * (1 - Math.exp(-dt / 44));
    if (Math.abs(target - progress) < .001) progress = target;
    const p = progress;
    const closeX = phase(p, .03, .72);
    const closeY = phase(p, .02, .67);
    const desktopOut = phase(p, .13, .43);
    const phoneIn = phase(p, .24, .48);
    const focus = phase(p, .83, .98);
    const set = (name, value, unit = '') => deviceStage.style.setProperty(name, value.toFixed(4) + unit);
    set('--crop-left', crop.left * closeX, 'px');
    set('--crop-right', crop.right * closeX, 'px');
    set('--crop-top', crop.top * closeY, 'px');
    set('--crop-bottom', crop.bottom * phase(p, .01, .51), 'px');
    set('--crop-radius', crop.radius * phase(p, .035, .72), 'px');
    set('--desktop-alpha', 1 - desktopOut);
    set('--desktop-blur', 4 * desktopOut, 'px');
    set('--desktop-scale', 1 - .25 * phase(p, .03, .48));
    set('--phone-alpha', phoneIn);
    set('--phone-rise', crop.height * .065 * (1 - phase(p, .3, .71)), 'px');
    set('--phone-scale', .94 + .06 * phase(p, .34, .72));
    set('--highlight-width', 100 * phase(p, .40, .60), '%');
    set('--choice-alpha', phase(p, .45, .62));
    set('--reason-alpha', phase(p, .5, .69));
    set('--dot-alpha', phase(p, .64, .69));
    set('--line-progress', phase(p, .65, .78));
    set('--caption-alpha', phase(p, .76, .95));
    set('--caption-blur', 5 * (1 - focus), 'px');
    desktopScene.setAttribute('aria-hidden', String(desktopOut >= .98));
    phoneScene.setAttribute('aria-hidden', String(phoneIn <= .02));
    if (progress !== target) queue();
  }

  function paintResume(view) {
    if (calm.matches) return;
    // Use the resting grid positions. The moving surfaces must not trigger themselves.
    const top = resumeConsole.getBoundingClientRect().top;
    const decisionTop = top + decisionCard.offsetTop;
    const entry = view - Math.min(48, view * .065);
    if (top < entry) resumeConsole.toggleAttribute('data-resume-in', true);
    else if (top > view + 40) resumeConsole.removeAttribute('data-resume-in');
    if (decisionTop < entry) resumeConsole.toggleAttribute('data-decision-in', true);
    else if (decisionTop > view + 40) resumeConsole.removeAttribute('data-decision-in');
  }

  function measure() {
    resumeConsole.toggleAttribute('data-assembly', !calm.matches);
    pinTop = mast.offsetHeight;
    document.documentElement.style.setProperty('--mast-height', pinTop + 'px');
    measureDevices();
    const pageWidth = document.documentElement.clientWidth;
    reel.style.setProperty('--page-width', pageWidth + 'px');
    const rightRail = mast.querySelector('.mast-author');
    const leftRail = mast.querySelector('.mast-project');
    const left = leftRail.offsetWidth ? leftRail : wordmark;
    const right = rightRail.offsetWidth ? rightRail : menu;
    const freeHalf = Math.min(pageWidth/2 - left.getBoundingClientRect().right,
      right.getBoundingClientRect().left - pageWidth/2);
    // Only dock when the entire form fits at its original width, with space for focus outlines.
    const canDock = slot.clientWidth <= 2 * (freeHalf - 8);
    if (canDock) {
      composerTrack.style.setProperty('--composer-start', (slot.getBoundingClientRect().top - main.getBoundingClientRect().top) + 'px');
      composerTrack.style.setProperty('--composer-inset', Math.max(0, (pinTop - slot.offsetHeight) / 2) + 'px');
    }
    composerTrack.toggleAttribute('data-dock', canDock);
    paint();
  }

  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', queue, {passive: true});
  window.addEventListener('resize', measure);
  calm.addEventListener('change', measure);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(mast);
    observer.observe(slot);
    observer.observe(slot.closest('.chat-intro'));
    observer.observe(slot.closest('.chat-opening'));
    observer.observe(resumeConsole);
  }
  document.fonts.ready.then(measure);
  measure();
})();
