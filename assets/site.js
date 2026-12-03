"use strict";

const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const viewer = document.querySelector("#viewer");
document.querySelectorAll("[data-expand]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector("#viewer-title").textContent = button.dataset.expand;
    viewer.querySelector(".viewer-body").replaceChildren(button.querySelector(".mount").cloneNode(true));
    viewer.showModal();
  });
});
document.querySelectorAll("dialog").forEach(dialog => {
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});
// Keep page navigation native so these files work directly from disk.
document.querySelectorAll(".cutword").forEach(word => {
  let start;
  let release;
  word.addEventListener("pointerdown", event => {
    if (reduceMotion.matches || !event.isPrimary || event.button !== 0) return;
    release?.cancel();
    start = {x: event.clientX, y: event.clientY};
    word.setPointerCapture(event.pointerId);
  });
  word.addEventListener("pointermove", event => {
    if (!start || !word.hasPointerCapture(event.pointerId)) return;
    const x = Math.max(-75, Math.min(75, event.clientX - start.x));
    const y = Math.max(-60, Math.min(60, event.clientY - start.y));
    word.style.transform = "translate(" + x + "px," + y + "px) rotate(" + x / 15 + "deg)";
  });
  word.addEventListener("lostpointercapture", () => {
    start = null;
    const from = word.style.transform || "none";
    word.style.transform = "";
    if (!reduceMotion.matches) release = word.animate([{transform:from},{transform:"none"}],
      {duration:200,easing:"cubic-bezier(.4,0,.2,1)"});
  });
});

// Each placeholder has its own movement. Run one cycle on entry or on hover.
const mounts = document.querySelectorAll(".cover .mount,.case-hero .mount");
const visible = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle("moving", entry.isIntersecting && !reduceMotion.matches);
  }
}, {threshold:0.4});
mounts.forEach(mount => visible.observe(mount));
const chapterLinks = [...document.querySelectorAll(".toc nav a")];
if (chapterLinks.length) {
  const updateChapter = () => {
    const line = Math.min(200, innerHeight * .3);
    let active = chapterLinks[0];
    for (const link of chapterLinks) {
      if (document.getElementById(link.hash.slice(1)).getBoundingClientRect().top <= line) active = link;
    }
    chapterLinks.forEach(link => {
      if (link === active) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    });
  };
  updateChapter();
  window.addEventListener("scroll", updateChapter, {passive:true});
}
// 进入工作经历时，积木依次从上方落下并搭在一起。
const stacks = document.querySelectorAll(".brick-stack");
if ("IntersectionObserver" in window && !reduceMotion.matches) {
  stacks.forEach(stack => {
    const rows = [...stack.querySelectorAll(".brick-row")];
    const bricks = rows.map(row => row.querySelector(".brick"));
    const details = rows.map(row => row.lastElementChild);
    stack.classList.add("stack-ready");
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      // 先落底座，再落上层；文字在各自积木落稳后显示。
      [...rows.keys()].reverse().forEach((index, step) => {
        const delay = step * 480;
        bricks[index].animate([
          {transform:"translateY(-280px)", opacity:0, offset:0},
          {transform:"translateY(-210px)", opacity:1, offset:.18},
          {transform:"translateY(7px)", opacity:1, offset:.78},
          {transform:"translateY(-3px)", opacity:1, offset:.88},
          {transform:"translateY(0)", opacity:1, offset:1}
        ], {duration:850, delay, easing:"cubic-bezier(.32,.02,.67,1)", fill:"forwards"});
        details[index].animate([
          {opacity:0, transform:"translateY(8px)"},
          {opacity:1, transform:"translateY(0)"}
        ], {duration:320, delay:delay + 620, easing:"ease-out", fill:"forwards"});
      });
    }, {threshold:.12, rootMargin:"0px 0px -12% 0px"});
    observer.observe(stack);
  });
}

// 按内容进入视口的顺序轻柔呈现，不依赖滚动事件逐帧计算。
if ("IntersectionObserver" in window && !reduceMotion.matches) {
  const targets = document.querySelectorAll(".skills h2, .skills li, .creative-home h2, .creative-home .intro, .creative-links a, .experience h2");
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const node = entry.target;
      node.classList.add("is-revealed");
      reveal.unobserve(node);
    });
  }, {rootMargin:"0px 0px -7% 0px", threshold:0.08});
  targets.forEach(node => {
    if (node.getBoundingClientRect().top > innerHeight) node.classList.add("reveal-ready");
    reveal.observe(node);
  });
}

// 工具箱：只在进入视口或交互时运行轻量物理动画。
const toolbox = document.querySelector('.toolbox-board');
if (toolbox) {
  const stickers = [...toolbox.querySelectorAll('.tool-sticker')];
  let bodies = [], raf = 0, last = 0, quiet = 0, active = false, dragging = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function draw(b) { b.el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.angle}rad)`; }
  function wake() { if (!active || reduced.matches || raf) return; quiet = 0; last = 0; raf = requestAnimationFrame(tick); }
  function layout() {
    if (raf) cancelAnimationFrame(raf); raf = 0; dragging = null;
    const width = toolbox.clientWidth, height = toolbox.clientHeight;
    const size = stickers[0].offsetWidth, radius = size * .48;
    bodies = stickers.map((el,i) => {
      const cols = Math.max(2, Math.floor((width - 24) / (size + 8)));
      const col = i % cols, row = Math.floor(i / cols);
      const usable = width - size - 20;
      const x = 10 + (cols === 1 ? 0 : col * usable / (cols - 1));
      const b = {el,x,y:reduced.matches ? height-size-12-row*(size+4) : -size-(i%4)*size*.85, vx:0,vy:0,angle:(i%3-1)*.12,spin:0,r:radius,size};
      draw(b); return b;
    });
    if (active) wake();
  }
  function tick(time) {
    if (!last) last=time;
    const dt=Math.min((time-last)/16.67,2); last=time;
    const w=toolbox.clientWidth,h=toolbox.clientHeight;
    let energy=0;
    for (const b of bodies) {
      if (b === dragging) continue;
      b.vy+=.38*dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.angle+=b.spin*dt;
      b.vx*=Math.pow(.992,dt); b.spin*=Math.pow(.985,dt);
      if(b.x<3){b.x=3;b.vx=Math.abs(b.vx)*.48;b.spin+=.014}
      if(b.x>w-b.size-3){b.x=w-b.size-3;b.vx=-Math.abs(b.vx)*.48;b.spin-=.014}
      if(b.y>h-b.size-4){b.y=h-b.size-4;b.vy=Math.abs(b.vy)<1.1?0:-Math.abs(b.vy)*.32;b.vx*=.94;b.spin*=.9}
      if(b.y<0 && b.vy<0){b.y=0;b.vy*=-.35}
    }
    for(let i=0;i<bodies.length;i++) for(let j=i+1;j<bodies.length;j++){
      const a=bodies[i],b=bodies[j]; let dx=(b.x+b.size/2)-(a.x+a.size/2),dy=(b.y+b.size/2)-(a.y+a.size/2);
      let d=Math.hypot(dx,dy)||.01, min=a.r+b.r;
      if(d>=min)continue; const nx=dx/d,ny=dy/d, overlap=min-d;
      const ma=a===dragging?0:1,mb=b===dragging?0:1,sum=ma+mb;if(!sum)continue;
      a.x-=nx*overlap*ma/sum;a.y-=ny*overlap*ma/sum;b.x+=nx*overlap*mb/sum;b.y+=ny*overlap*mb/sum;
      const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
      if(speed<0){const impulse=-(1.25)*speed/sum;a.vx-=impulse*nx*ma;a.vy-=impulse*ny*ma;b.vx+=impulse*nx*mb;b.vy+=impulse*ny*mb;a.spin-=impulse*.003;b.spin+=impulse*.003}
    }
    for(const b of bodies){draw(b);energy+=Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.spin)*10}
    quiet=energy<5&&!dragging?quiet+1:0;
    if(quiet>45){raf=0;return} raf=requestAnimationFrame(tick);
  }
  stickers.forEach(el=>{
    el.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return; const b=bodies.find(x=>x.el===el); if(!b)return;dragging=b;b.vx=b.vy=b.spin=0;b.px=e.clientX;b.py=e.clientY;b.pt=performance.now();el.setPointerCapture(e.pointerId);el.classList.add('is-dragging');wake()});
    el.addEventListener('pointermove',e=>{const b=dragging;if(!b||b.el!==el)return;const now=performance.now(),dt=Math.max(8,now-b.pt),dx=e.clientX-b.px,dy=e.clientY-b.py;b.x=Math.max(3,Math.min(toolbox.clientWidth-b.size-3,b.x+dx));b.y=Math.max(3,Math.min(toolbox.clientHeight-b.size-3,b.y+dy));b.vx=Math.max(-18,Math.min(18,dx*16/dt));b.vy=Math.max(-18,Math.min(18,dy*16/dt));b.spin=b.vx*.004;b.px=e.clientX;b.py=e.clientY;b.pt=now;draw(b);wake()});
    el.addEventListener('lostpointercapture',()=>{if(dragging?.el!==el)return;if(performance.now()-dragging.pt>100)dragging.vx=dragging.vy=0;dragging=null;el.classList.remove('is-dragging');wake()});
    el.addEventListener('keydown',e=>{const dirs={ArrowLeft:[-7,0],ArrowRight:[7,0],ArrowUp:[0,-9],ArrowDown:[0,5]};if(!dirs[e.key])return;e.preventDefault();const b=bodies.find(x=>x.el===el);if(!b)return;if(reduced.matches){b.x=Math.max(3,Math.min(toolbox.clientWidth-b.size-3,b.x+dirs[e.key][0]));b.y=Math.max(3,Math.min(toolbox.clientHeight-b.size-3,b.y+dirs[e.key][1]));draw(b)}else{b.vx+=dirs[e.key][0];b.vy+=dirs[e.key][1];wake()}});
  });
  toolbox.classList.add('has-physics'); layout();
  const observer=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active)wake();else if(raf){cancelAnimationFrame(raf);raf=0}}, {threshold:.12});observer.observe(toolbox);
  let resizeTimer; window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(layout,180)},{passive:true});
  reduced.addEventListener('change',layout);
}

// 在线托管时使用打包在同一站点根目录中的网易云原案例。
const neteaseLink = document.querySelector("[data-netease-case]");
if (neteaseLink && location.protocol !== "file:") neteaseLink.href = new URL("work/netease/", document.baseURI).href;
