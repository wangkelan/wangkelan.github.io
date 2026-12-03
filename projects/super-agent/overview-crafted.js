(() => {
  const section = document.querySelector('#project-overview');
  if (!section) return;
  section.classList.add('overview-crafted');
  const intro = section.querySelector('.overview-intro');
  const art = document.createElement('img');
  art.className = 'overview-concept';
  art.src = 'assets/job-context.svg';
  art.alt = '';
  art.setAttribute('aria-hidden', 'true');
  intro.append(art);
  const factArt = ['overview-people.svg', 'overview-practice.svg', 'overview-delivery.svg'];
  section.querySelectorAll('.overview-facts dt').forEach((heading, index) => {
    if (!factArt[index]) return;
    const illustration = document.createElement('img');
    illustration.className = 'overview-fact-art';
    illustration.src = `assets/${factArt[index]}`;
    illustration.alt = '';
    illustration.setAttribute('aria-hidden', 'true');
    illustration.width = 240;
    illustration.height = 140;
    heading.prepend(illustration);
  });
  const figure = document.createElement('figure');
  figure.className = 'overview-product';
  figure.innerHTML = `<button type="button" aria-label="放大查看岗位协作界面"><img src="assets/superagent-overview-3x.png" alt="AI 全栈工程师岗位内，团队成员、候选人推荐、判断依据与团队消息在同一工作空间中呈现" width="1280" height="720" loading="lazy"><span class="overview-image-action" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg></span></button>`;
  intro.after(figure);
  const dialog = document.createElement('dialog');
  dialog.className = 'overview-image-dialog';
  dialog.innerHTML = `<button type="button" aria-label="关闭大图">×</button><img src="assets/superagent-overview-3x.png" alt="Super Agent 岗位协作界面原图">`;
  section.append(dialog);
  figure.querySelector('button').addEventListener('click', () => dialog.showModal());
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

  // Reuse the original product HTML in an isolated, local demonstration.
  const sourceButton=figure.querySelector('button');
  const shell=document.createElement('div');shell.className='overview-demo-shell';
  sourceButton.before(shell);shell.append(sourceButton);
  const frameEl=document.createElement('iframe');frameEl.title='Super Agent 候选人判断流程演示';frameEl.src='product/overview-demo.html?v=20261115-loop';frameEl.tabIndex=-1;shell.append(frameEl);
  let ready=false,visible=false;
  const motionPreference=matchMedia('(prefers-reduced-motion:reduce)');
  const command=value=>frameEl.contentWindow?.postMessage({type:'overview-demo-command',command:value},'*');
  const syncPlayback=()=>{if(ready)command(visible&&!document.hidden&&!motionPreference.matches?'play':'pause');};
  window.addEventListener('message',e=>{
    if(e.source!==frameEl.contentWindow)return;
    if(e.data?.type==='overview-demo-ready'){ready=true;shell.classList.add('demo-ready');syncPlayback();}
  });
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncPlayback();},{threshold:.35}).observe(shell);
  document.addEventListener('visibilitychange',syncPlayback);
  motionPreference.addEventListener('change',syncPlayback);
  function fitDemo(){const width=shell.clientWidth;frameEl.style.width=width<=600?'100%':'1280px';frameEl.style.height=width<=600?'760px':'720px';frameEl.style.transform=width<=600?'none':'scale('+width/1280+')';}
  new ResizeObserver(fitDemo).observe(shell);fitDemo();

  // Scroll progress owns only these presentation layers, never the image/dialog.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const media=shell;
  const facts=[...section.querySelectorAll('.overview-facts>div')];
  const hero=document.querySelector('.hg-hero,.case-opening');
  const items=[{el:intro,anchor:intro,start:.94,end:.61,lift:24,scale:0},
    {el:media,anchor:figure,start:1.04,end:.24,lift:64,scale:.05},
    ...facts.map((el,i)=>({el,anchor:el,start:.96-i*.035,end:.73-i*.035,lift:20,scale:0}))];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>1-Math.pow(1-x,3);
  let frame=0,last=0,fade=1,heroTop=0,heroHeight=1;
  function pageTop(el){let y=0;for(let node=el;node;node=node.offsetParent)y+=node.offsetTop;return y;}
  function measure(){
    items.forEach(item=>{item.top=pageTop(item.anchor);});
    if(hero){heroTop=pageTop(hero);heroHeight=hero.offsetHeight;}
    wake();
  }
  function draw(now){
    const dt=Math.min(.05,(now-(last||now-16))/1000);last=now;
    const alpha=1-Math.exp(-dt/.085);let moving=false;
    items.forEach(item=>{
      const target=reduced.matches?1:ease(clamp((innerHeight*item.start-(item.top-scrollY))/(innerHeight*(item.start-item.end))));
      if(item.value===undefined||reduced.matches)item.value=target;
      else item.value+=(target-item.value)*alpha;
      if(Math.abs(target-item.value)<.001)item.value=target;else moving=true;
      const remaining=1-item.value;
      item.el.style.transform=remaining?'translate3d(0,'+(remaining*item.lift)+'px,0) scale('+(1-item.scale*remaining)+')':'none';
      item.el.style.opacity=String(item.value);
    });
    const targetFade=reduced.matches?1:1-.65*ease(clamp(((scrollY-heroTop)/heroHeight-.18)/.7));
    fade+=(targetFade-fade)*alpha;
    if(Math.abs(targetFade-fade)<.001)fade=targetFade;else moving=true;
    // Gallery opacity is independent of the existing card/entrance transforms.
    const gallery=hero?.querySelector('.hg-gallery');
    if(gallery)gallery.style.opacity=String(fade);
    frame=moving?requestAnimationFrame(draw):0;if(!frame)last=0;
  }
  function wake(){if(!frame)frame=requestAnimationFrame(draw);}
  window.addEventListener('scroll',wake,{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  reduced.addEventListener('change',measure);
  window.addEventListener('pageshow',measure);
  new ResizeObserver(measure).observe(section);
  if(hero)new ResizeObserver(measure).observe(hero);
  document.fonts.ready.then(measure);
  measure();
})();
