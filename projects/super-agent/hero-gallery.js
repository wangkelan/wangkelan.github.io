(() => {
  const hero = document.querySelector('.case-opening');
  if (!hero) return;
  hero.classList.add('hg-hero');
  hero.querySelector('h1').innerHTML = '<span class="hero-title-line">让招聘<span class="hero-title-punctuation">，</span></span><span class="hero-title-line">从一句话开始</span>';
  const product = hero.querySelector('.hero-product-link');
  product.innerHTML = '体验产品';
  const actions = hero.querySelector('.hero-actions');
  actions.prepend(product); // Keep the URL and existing delegated entry transition.
  const caseLink = actions.querySelector('.hero-case-link');
  caseLink.href = '#project-overview';
  caseLink.innerHTML = '查看设计过程';
  const cards = [
    {key:'break',title:'发现工作断点',note:'评估在产品内，判断与沟通却在外部，招聘工作由此断开。',src:'assets/hero-photo-break.png',alt:'空间隔断与光线的摄影意象，AI 生成氛围图',href:'#design-premise'},
    {key:'task',title:'组织岗位任务',note:'需求未明确时继续讨论，确认发布后，在同一岗位中持续推进。',src:'assets/hero-photo-task.png',alt:'整理纸张与笔记的手部特写，AI 生成氛围图',href:'#experience'},
    {key:'candidate',title:'支持用人判断',note:'先看沟通条件，再读推荐依据，留下需要核实的问题。',src:'assets/hero-photo-candidate.png',alt:'专注聆听的人物近景，AI 生成氛围图',href:'#candidate-reading'},
    {key:'action',title:'明确执行边界',note:'讨论、推荐与操作采用不同响应；改变状态前由用户核对确认。',src:'assets/hero-photo-action.png',alt:'陶土与灰蓝交融的抽象色彩，AI 生成氛围图',href:'#agent-response-rules'},
    {key:'team',title:'共享协作上下文',note:'讨论与操作留在同一岗位，协作者按权限推进，简报汇总待处理事项。',src:'assets/hero-photo-team.png',alt:'淡紫与麦黄交融的抽象色彩，AI 生成氛围图',href:'#team-design'},
    {key:'brief',title:'接住后续推进',note:'请求提交后仍要协调时间，分别记录进展、对外状态、责任与待办。',src:'assets/hero-photo-brief.png',alt:'笔记本与铅笔的工作静物，AI 生成氛围图',href:'#recruitment-continuity'},
    {key:'delivery',title:'保留下一步入口',note:'已上线：标记后原位保留 5 秒，可以直接发起沟通，也可以继续筛选。',src:'assets/hero-photo-delivery.png',alt:'纸张校对与夹子的工作细节，AI 生成氛围图',href:'#ie-change'},
    {key:'reflection',title:'落地与复盘',note:'从需求讨论到开发验收，回看已落地的设计，以及仍需验证的问题。',src:'assets/closing-collaboration.png',alt:'两人共同整理资料的手绘协作插画',href:'#outcome'}
  ];
  const previews = {
    break:['legacy-list.png','旧版候选人列表：评估与后续工作分离'],
    task:['cover-current-task.png','需求讨论与岗位发布的当前界面'],
    candidate:['cover-current-candidate.png','候选人沟通条件、推荐依据与待确认问题'],
    action:['cover-current-action.png','当前候选人状态变更确认界面'],
    team:['cover-current-team.png','当前多人岗位协作空间'],
    brief:['cover-current-continuity.png','交付人员继续处理时间确认，设计示意'],
    delivery:['cover-current-iteration.png','标记后保留卡片并原位打开沟通安排'],
    reflection:['cover-current-outcome.png','已上线调整与待验证效果的项目总结']
  };
  const photo = c => '<img src="'+c.src+'" alt="'+(c.alt||c.title+'概念示意')+'" draggable="false">';
  const gallery = document.createElement('div');
  gallery.className = 'hg-gallery';
  gallery.setAttribute('aria-label','设计章节预览');
  const lanes = [
    {name:'left-outer',speed:8,direction:1,phase:.18,decorative:true,order:[0,1,2,3,4,5]},
    {name:'left-inner',speed:16,direction:-1,phase:.52,order:[2,0,1,6]},
    {name:'right-inner',speed:15,direction:1,phase:.72,order:[4,3,5,7]},
    {name:'right-outer',speed:7,direction:-1,phase:.36,decorative:true,order:[5,3,1,4,2,0]}
  ];
  const patterns=['ribbon','loops','folds','geometry','contour','pieces'];
  lanes.forEach(lane=>{
    const viewport = document.createElement('div');
    viewport.className = 'hg-lane hg-'+lane.name;
    if(lane.decorative){viewport.setAttribute('aria-hidden','true');viewport.inert=true;}
    const belt = document.createElement('div');
    belt.className = 'hg-belt';
    // Each card wraps only while completely outside the masked viewport.
    for(let group=0;group<1;group++){
      const set=document.createElement('div'); set.className='hg-set';
      lane.order.forEach((index,slot)=>{
        if(lane.decorative){
          const tile=document.createElement('div');tile.className='hg-decoration hg-decoration-'+slot;
          tile.innerHTML='<img src="assets/orbit-'+patterns[index]+'.svg" alt="" draggable="false">';
          set.append(tile);return;
        }
        const c=cards[index], button=document.createElement('button');
        button.type='button';button.className='hg-card hg-'+c.key;button.dataset.card=index;
        button.setAttribute('aria-label','预览'+c.title);
        button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','hg-preview');
        button.innerHTML='<span class="hg-card-surface">'+photo(c)+'<span class="hg-card-title">'+c.title+'</span></span>';
        set.append(button);
      });
      belt.append(set);
    }
    viewport.append(belt);gallery.append(viewport);lane.belt=belt;
  });
  hero.append(gallery);
  const preview=document.createElement('aside');
  preview.id='hg-preview';preview.className='hg-preview';preview.hidden=true;hero.append(preview);
  const staticCards=document.createElement('div');staticCards.className='hg-static';
  staticCards.innerHTML=cards.map(c=>'<a class="hg-static-card hg-'+c.key+'" href="'+c.href+'">'+photo(c)+'<div class="hg-preview-copy"><h2>'+c.title+'</h2><p>'+c.note+'</p></div></a>').join('');
  hero.append(staticCards);
  const compact=matchMedia('(max-width:1050px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let active=null,hovered=null,closeTimer,animations=[];
  let motionRate=1,motionTarget=1,rateFrame=0;
  let scrollDrive=0,scrollFrame=0,scrollTick=0,lastScroll=window.scrollY;
  lanes.forEach((lane,i)=>{lane.inertia={velocity:0,acceleration:0,gain:lane.decorative?.32:.78,omega:[8,11,10.5,7.5][i]};});
  function applyMotionRates(){
    animations.forEach(a=>{a.playbackRate=motionRate;});
  }
  function resetScrollMotion(){
    scrollDrive=0;scrollTick=0;
    lanes.forEach(l=>{l.inertia.velocity=0;l.inertia.acceleration=0;});
  }
  function reactToScroll(now){
    const dt=Math.min(.05,(now-(scrollTick||now-16))/1000);scrollTick=now;
    if(active||document.hidden||compact.matches||reduced.matches){
      resetScrollMotion();scrollFrame=0;return;
    }
    // A critically damped spring follows a transient velocity, not a scroll position.
    // Substeps keep damping consistent across frame rates; integrated phase is never reset.
    const steps=Math.ceil(dt*120),step=dt/steps;
    const advances=new Map(lanes.map(l=>[l,0]));
    for(let n=0;n<steps;n++){
      scrollDrive*=Math.exp(-step/.22);
      lanes.forEach(l=>{
        const s=l.inertia,target=scrollDrive*s.gain,w=s.omega;
        s.acceleration+=(w*w*(target-s.velocity)-2*w*s.acceleration)*step;
        s.velocity+=s.acceleration*step;
        advances.set(l,advances.get(l)+s.velocity*step);
      });
    }
    animations.forEach(a=>{
      const duration=a.effect.getTiming().duration;
      const time=(a.currentTime||0)+advances.get(a.scrollLane)*a.orbitMilliseconds*motionRate;
      a.currentTime=((time%duration)+duration)%duration;
    });
    if(Math.abs(scrollDrive)>.1||lanes.some(l=>Math.abs(l.inertia.velocity)>.1||Math.abs(l.inertia.acceleration)>.2))
      scrollFrame=requestAnimationFrame(reactToScroll);
    else{resetScrollMotion();scrollFrame=0;}
  }
  window.addEventListener('scroll',()=>{
    const delta=window.scrollY-lastScroll;lastScroll=window.scrollY;
    if(active||document.hidden||compact.matches||reduced.matches)return;
    const bounds=hero.getBoundingClientRect();
    if(bounds.bottom<=0||bounds.top>=innerHeight)return;
    scrollDrive=Math.max(-1800,Math.min(1800,scrollDrive+delta*4.5));
    if(!scrollFrame)scrollFrame=requestAnimationFrame(reactToScroll);
  },{passive:true});
  function easeMotion(target){
    if(target===motionTarget&&rateFrame)return;
    cancelAnimationFrame(rateFrame);motionTarget=target;
    const from=motionRate,start=performance.now();
    if(target)animations.forEach(a=>{a.playbackRate=motionRate;a.play();});
    function step(now){
      const t=Math.min(1,(now-start)/260),ease=t*t*(3-2*t);
      motionRate=from+(target-from)*ease;
      applyMotionRates();
      if(t<1)rateFrame=requestAnimationFrame(step);
      else{rateFrame=0;if(!target)animations.forEach(a=>a.pause());}
    }
    rateFrame=requestAnimationFrame(step);
  }
  const pause=()=>easeMotion(0);
  const resume=()=>{if(!active&&!compact.matches&&!reduced.matches&&!document.hidden)easeMotion(1);};
  let previewMotion=null,closingCard=null;
  function close(){
    clearTimeout(closeTimer);closingCard=active;active?.setAttribute('aria-expanded','false');
    active=null;hero.classList.remove('hg-preview-open');resume();
    const opacity=getComputedStyle(preview).opacity;
    previewMotion?.cancel();
    if(reduced.matches||preview.hidden){preview.hidden=true;closingCard=null;return;}
    const exit=preview.animate([{opacity,transform:'translateY(0)'},{opacity:0,transform:'translateY(3px)'}],{duration:180,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
    previewMotion=exit;
    exit.finished.then(()=>{if(previewMotion===exit&&!active){preview.hidden=true;closingCard=null;exit.cancel();previewMotion=null;}}).catch(()=>{});
  }
  function positionPreview(){
    if(!active)return;
    const h=hero.getBoundingClientRect(),r=active.getBoundingClientRect();
    const left=r.left+r.width/2<h.left+h.width/2,gap=14,edge=16;
    const rect=e=>{const b=e.getBoundingClientRect(),px=e===active?b.width*.025:0,py=e===active?b.height*.025:0;return {left:b.left-h.left-px,right:b.right-h.left+px,top:b.top-h.top-py,bottom:b.bottom-h.top+py};};
    const card=rect(active);
    // Anchor to the hovered card. Decorative orbit tiles must not push the panel away.
    const obstacles=[];
    hero.querySelectorAll('.project-name,h1,.hero-subtitle,.hero-actions').forEach(e=>obstacles.push(rect(e)));
    preview.classList.remove('hg-preview-compact');
    const width=Math.min(340,h.width-2*edge);
    preview.style.width=width+'px';
    const ph=preview.offsetHeight;
    const minY=Math.max(edge,edge-h.top);
    const maxY=Math.max(minY,Math.min(h.height,innerHeight-h.top)-ph-edge);
    const clampX=x=>Math.max(edge,Math.min(x,h.width-width-edge));
    const clampY=y=>Math.max(minY,Math.min(y,maxY));
    const sideY=clampY(card.top);
    const options=[
      {x:left?card.right+gap:card.left-width-gap,y:sideY},
      {x:left?card.left-width-gap:card.right+gap,y:sideY},
      {x:(card.left+card.right-width)/2,y:card.bottom+gap},
      {x:(card.left+card.right-width)/2,y:card.top-ph-gap}
    ].map((p,i)=>{
      const x=clampX(p.x),y=clampY(p.y);
      const area=b=>Math.max(0,Math.min(x+width,b.right)-Math.max(x,b.left))*Math.max(0,Math.min(y+ph,b.bottom)-Math.max(y,b.top));
      return {x,y,score:area(card)*20+obstacles.reduce((n,b)=>n+area(b),0)*4+Math.abs(x-p.x)+Math.abs(y-p.y)+i*24};
    });
    options.sort((a,b)=>a.score-b.score);
    const placement=options[0];
    preview.style.visibility='visible';
    preview.style.left=placement.x+'px';preview.style.top=placement.y+'px';
  }
  function open(button){
    clearTimeout(closeTimer);pause();if(active===button)return;
    closingCard=null;previewMotion?.cancel();previewMotion=null;
    active?.setAttribute('aria-expanded','false');active=button;
    const c=cards[Number(button.dataset.card)];button.setAttribute('aria-expanded','true');
    preview.dataset.preview=c.key;
    preview.innerHTML=(c.key==='reflection'?'':'<div class="hg-preview-visual"><img class="hg-preview-image" src="assets/'+previews[c.key][0]+'" alt="'+previews[c.key][1]+'" width="600" height="400"></div>')+'<div class="hg-preview-copy"><h2>'+c.title+'</h2><p>'+c.note+'</p><a href="'+c.href+'"><span>查看章节</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg></a></div>';
    preview.hidden=false;hero.classList.add('hg-preview-open');positionPreview();
    // Recheck the settled position after the gentle 260 ms deceleration.
    setTimeout(()=>{if(active===button)positionPreview();},280);
    preview.getAnimations().forEach(a=>a.cancel());
    if(!reduced.matches)previewMotion=preview.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});
  }
  const deferClose=()=>{clearTimeout(closeTimer);closeTimer=setTimeout(()=>{
    if(!hovered&&!preview.matches(':hover')&&!preview.contains(document.activeElement)&&document.activeElement!==active)close();
  },320);}; // Allow traversal to the side panel while the track settles.
  gallery.addEventListener('pointerover',e=>{const b=e.target.closest('.hg-card');if(b){hovered=b;open(b);}});
  gallery.addEventListener('pointerout',e=>{if(!e.target.closest('.hg-card')?.contains(e.relatedTarget)){hovered=null;deferClose();}});
  gallery.addEventListener('focusin',e=>{const b=e.target.closest('.hg-card');if(b)open(b);});
  gallery.addEventListener('focusout',deferClose);
  gallery.addEventListener('click',e=>{const b=e.target.closest('.hg-card');if(b){const href=cards[Number(b.dataset.card)].href;hovered=null;b.blur();close();location.hash=href;}});
  gallery.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&active){e.preventDefault();preview.querySelector('a').focus();}});
  preview.addEventListener('pointerenter',()=>{clearTimeout(closeTimer);if(closingCard)open(closingCard);});
  preview.addEventListener('pointerleave',deferClose);
  preview.addEventListener('focusout',deferClose);
  preview.addEventListener('keydown',e=>{if(e.key==='Tab'&&e.shiftKey&&active){e.preventDefault();active.focus({preventScroll:true});}});
  hero.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){const b=active;close();b.focus({preventScroll:true});close();}});
  preview.addEventListener('click',e=>{if(e.target.closest('a')){hovered=null;document.activeElement.blur();close();}});
  let entranceStarted=false,entranceAnimations=[];
  function bloom(){
    if(entranceStarted)return;
    entranceStarted=true;
    if(reduced.matches||compact.matches)return;
    const centerAnimation=hero.querySelector('.hero-content').getAnimations().find(a=>a.animationName==='hg-center-bloom');
    const start=centerAnimation?.startTime??document.timeline.currentTime;
    lanes.forEach(lane=>{
      // Expand the shared scene around its center, independently of each orbit.
      const outer=lane.decorative;
      const a=lane.belt.animate([
        {transform:outer?'scale(.76,.84)':'scale(.84,.9)',opacity:0},
        {transform:'scale(1,1)',opacity:1}
      ],{duration:outer?1080:1000,delay:outer?35:0,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
      a.startTime=start;entranceAnimations.push(a);
      a.finished.then(()=>a.cancel()).catch(()=>{});
    });
  }
  function layout(){
    animations.forEach(a=>{a.effect.target.dataset.orbitProgress=(a.currentTime||0)/a.effect.getTiming().duration;});
    animations.forEach(a=>a.cancel());animations=[];
    if(compact.matches||reduced.matches){close();return;}
    lanes.forEach((lane,i)=>{
      const outer=lane.name.includes('outer'),left=lane.name.startsWith('left'),sign=left?-1:1;
      const w=hero.clientWidth,h=hero.clientHeight;
      const safe=(w-hero.querySelector('.hero-content').offsetWidth)/2-24;
      // Keep the foreground apex outside the content; spend the extra radius outward.
      const radius=outer?Math.min(left?365:340,safe*.72):Math.min(left?305:285,safe*.59);
      // Reference: the middle bows away from the title; ends curve inward.
      const base=outer?-18:Math.max(175,safe-245);
      const buttons=[...lane.belt.querySelectorAll('.hg-card,.hg-decoration')].filter(e=>getComputedStyle(e).display!=='none');
      buttons.forEach((button,j)=>{
        const cw=button.offsetWidth,ch=button.offsetHeight;
        // Shared radius and period preserve spacing between different-sized cards.
        const ry=h/2+(outer?65:78),samples=[];let length=0;
        for(let n=0;n<=240;n++){
          const t=n/240,u=lane.direction<0?1-t:t,angle=-Math.PI/2+Math.PI*u;
          const depth=Math.cos(angle),cx=base+radius*(1-depth);
          const x=(left?cx:w-cx)-cw/2,y=h/2+ry*Math.sin(angle)-ch/2;
          if(n)length+=Math.hypot(x-samples[n-1].x,y-samples[n-1].y);
          const tangent=Math.atan2(radius*Math.sin(angle),ry*Math.cos(angle))*180/Math.PI;
          samples.push({x,y,u,depth,length,tangent});
        }
        const frames=samples.map(p=>({offset:p.length/length,
          transform:'translate3d('+p.x+'px,'+p.y+'px,0) perspective(1100px) rotateY('+sign*(4-2*p.depth)+'deg) rotateZ('+sign*Math.max(-1.2,Math.min(1.2,p.tangent*.022))+'deg) scale('+((outer?.78:.82)+p.depth*(outer?.12:.2))+')',
          opacity:(outer?.3:.48)+p.depth*(outer?.28:.52),zIndex:String(Math.round(1+p.depth*8))}));
        const duration=length/(lane.speed*2)*1000;
        const a=button.animate(frames,{duration,iterations:Infinity,easing:'linear'});
        // Advance the same curve, never replace its transform or reset its phase.
        a.scrollLane=lane;
        a.orbitMilliseconds=duration/length;
        const previous=button.dataset.orbitProgress;
        a.currentTime=(previous===undefined?((lane.phase+j/buttons.length)%1):Number(previous))*duration;
        a.playbackRate=motionRate;
        if(!motionRate)a.pause();
        animations.push(a);
      });
    });
    applyMotionRates();bloom();if(active||document.hidden)pause();positionPreview();
  }
  new ResizeObserver(layout).observe(hero);
  compact.addEventListener('change',layout);reduced.addEventListener('change',()=>{if(reduced.matches)entranceAnimations.forEach(a=>a.cancel());layout();});
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  // Off-screen repeated cards must not scroll the hero when navigating with Tab.
  setInterval(()=>{
    if(compact.matches||reduced.matches)return;
    const h=hero.getBoundingClientRect();
    gallery.querySelectorAll('.hg-card').forEach(b=>{const r=b.getBoundingClientRect();b.tabIndex=r.top>=h.top+90&&r.bottom<=h.bottom-40?0:-1;});
  },250);
})();

