'use strict';
const menuButton = document.querySelector('.menu-toggle');
const caseNav = document.getElementById('case-nav');
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
}
menuButton.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', String(menuButton.getAttribute('aria-expanded') !== 'true'));
});
caseNav.addEventListener('click', closeMenu);
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.mast')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
const chapterLinks=Array.from(document.querySelectorAll('.mast nav a'));
const chapters=chapterLinks.map(link=>document.querySelector(link.hash));
let indexFrame=0;
function syncChapter(){
  indexFrame=0;
  let active=-1;
  const threshold=Math.min(200,window.innerHeight*0.29);
  chapters.forEach((section,i)=>{if(section.getBoundingClientRect().top<=threshold)active=i});
  chapterLinks.forEach((link,i)=>{
    if(i===active)link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function queueChapter(){if(!indexFrame)indexFrame=requestAnimationFrame(syncChapter)}
window.addEventListener('scroll',queueChapter,{passive:true});
window.addEventListener('resize',queueChapter);
syncChapter();

const tour=document.querySelector('.tour');
const shotPreview = document.getElementById('shotPreview');
const fullShot = shotPreview.querySelector('img');
tour.addEventListener('click', event => {
  const trigger = event.target.closest('.open-shot, .original-link');
  if (!trigger) return;
  const step = trigger.closest('.tour-captions article');
  const thumb = step.querySelector('.source-shot');
  shotPreview.querySelector('strong').textContent = step.querySelector('small').textContent;
  fullShot.src = thumb.currentSrc || thumb.src;
  fullShot.alt = thumb.alt;
  shotPreview.showModal();
  shotPreview.querySelector('.shot-scroll').scrollTo(0, 0);
});
shotPreview.querySelector('button').addEventListener('click', () => shotPreview.close());
shotPreview.addEventListener('click', event => {
  if (event.target === shotPreview) {
    const rect = shotPreview.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) shotPreview.close();
  }
});

