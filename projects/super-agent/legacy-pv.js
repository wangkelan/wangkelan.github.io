(()=>{
 const anchor=document.querySelector('#design-premise');if(!anchor)return;
 const slides=[
  {key:'assessment',title:'从招聘需求，<br>找到值得了解的人选',text:'早期产品围绕岗位需求组织面试与评估，用匹配结果帮助用人方筛选候选人。',duration:'0:23',alt:'专注查看候选人资料的人物近景，AI 生成示意'},
  {key:'ask',title:'围绕候选人，<br>继续追问与筛选',text:'用人方可以通过 Ask AI 追问项目经历、能力与岗位匹配情况，也可以补充筛选条件，缩小人选范围。',duration:'0:24',alt:'查阅信息时操作电脑的手部近景，AI 生成示意'},
  {key:'practice',title:'不只阅读简历，<br>也观察实际任务中的表现',text:'AI 协作力测评让候选人在编程环境中使用 AI 完成任务。评估关注实际操作与协作过程，补充简历之外的能力依据。',duration:'0:42',alt:'代码编辑器与编程工作台近景，AI 生成示意'}
 ];
 const root=document.createElement('section');root.className='legacy-pv';root.id='legacy-product-intro';root.setAttribute('aria-labelledby','legacy-pv-title');
 root.innerHTML=`<header class="lp-heading"><span>旧版产品</span><h2 id="legacy-pv-title">以候选人评估为核心的招聘产品</h2></header><div class="lp-slides" aria-roledescription="轮播" aria-label="旧版产品的三个重点">${slides.map((s,i)=>`<article class="lp-slide${i===0?' is-active':''}" ${i?'hidden inert':''} role="group" aria-roledescription="幻灯片" aria-label="${i+1} / 3"><button class="lp-cover" type="button" data-play="${i}" aria-label="播放${s.title.replace('<br>','')}，${s.duration}"><img src="assets/pv-scene-${s.key}${s.key==='practice'?'-workstation-v4':'-editorial-v3'}.png" alt="${s.alt}" width="1024" height="1280" loading="lazy"><span class="lp-cover-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m9 5 11 7-11 7Z"/></svg></span></button><div class="lp-copy"><h3>${s.title}</h3><p>${s.text}</p><button class="lp-play" type="button" data-play="${i}"><span class="lp-play-symbol" aria-hidden="true">▶</span><span>观看这段介绍</span><time>${s.duration}</time></button></div></article>`).join('')}</div><div class="lp-footer"><nav aria-label="切换产品介绍"><button class="lp-prev" type="button" aria-label="上一页"><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg></button><button class="lp-next" type="button" aria-label="下一页"><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg></button><span class="lp-count" aria-live="polite">01 / 03</span></nav></div>`;
 anchor.before(root);
 const dialog=document.createElement('dialog');dialog.className='legacy-pv-dialog';dialog.setAttribute('aria-labelledby','lp-video-title');
 dialog.innerHTML='<div class="legacy-pv-toolbar"><span id="lp-video-title"></span><button type="button" aria-label="关闭视频"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><video controls playsinline preload="none"></video>';
 document.body.append(dialog);const video=dialog.querySelector('video');
 root.querySelectorAll('[data-play]').forEach(button=>button.addEventListener('click',()=>{const s=slides[+button.dataset.play];dialog.querySelector('#lp-video-title').textContent=s.title.replace('<br>','');video.src=`assets/legacy-pv-${s.key}.mp4`;dialog.classList.remove('is-closing');dialog.showModal();video.play().catch(()=>{});}));
 let closing=false; function closeVideo(){if(closing||!dialog.open)return;closing=true;video.pause();dialog.classList.add('is-closing');setTimeout(()=>{dialog.close();dialog.classList.remove('is-closing');closing=false;},matchMedia('(prefers-reduced-motion:reduce)').matches?0:180);} dialog.querySelector('button').addEventListener('click',closeVideo);dialog.addEventListener('cancel',e=>{e.preventDefault();closeVideo();});dialog.addEventListener('click',e=>{if(e.target===dialog)closeVideo();});dialog.addEventListener('close',()=>video.pause());
 let current=0;const panels=[...root.querySelectorAll('.lp-slide')],prev=root.querySelector('.lp-prev'),next=root.querySelector('.lp-next'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const stage=root.querySelector('.lp-slides'),count=root.querySelector('.lp-count');
 count.innerHTML='<span class="lp-digit-window"><span class="lp-digit">01</span></span><span class="lp-total"> / 03</span>';
 const digit=count.querySelector('.lp-digit');
 let transitioning=false;
 // Decode the next photographs before a transition can reveal them.
 panels.forEach(p=>{const img=p.querySelector('img');img.loading='eager';img.decode().catch(()=>{});});
 function sizeStage(){
  if(transitioning)return;
  let height=0;
  panels.forEach(p=>{const hidden=p.hidden;p.hidden=false;height=Math.max(height,p.getBoundingClientRect().height);p.hidden=hidden;});
  stage.style.minHeight=`${Math.ceil(height)}px`;
 }
 new ResizeObserver(sizeStage).observe(root);
 document.fonts.ready.then(sizeStage);
 async function update(index){
  if(transitioning||index===current||index<0||index>=panels.length)return;
  transitioning=true;
  const direction=index>current?1:-1,old=panels[current],panel=panels[index];
  old.inert=true;old.setAttribute('aria-hidden','true');
  panel.hidden=false;panel.inert=true;panel.style.zIndex='2';
  panel.removeAttribute('aria-hidden');panel.classList.add('is-active');
  const animations=[];
  const animate=(el,frames,options)=>{const a=el.animate(frames,{fill:'both',...options});animations.push(a);return a;};
  if(!reduce.matches){
   const ease='cubic-bezier(.22,1,.36,1)';
   animate(panel.querySelector('.lp-cover'),[{clipPath:direction>0?'inset(0 0 0 100% round 16px)':'inset(0 100% 0 0 round 16px)'},{clipPath:'inset(0 0 0 0 round 16px)'}],{duration:680,easing:ease});
   animate(panel.querySelector('.lp-cover img'),[{transform:`scale(1.075) translateX(${direction*4}%)`},{transform:'scale(1.035) translateX(0)'}],{duration:800,easing:ease});
   animate(old.querySelector('.lp-copy'),[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:`translateY(${-direction*8}px)`}],{duration:180,easing:'ease-out'});
   animate(panel.querySelector('.lp-copy'),[{opacity:0,transform:`translateY(${direction*18}px)`},{opacity:1,transform:'translateY(0)'}],{duration:500,delay:150,easing:ease});
   await animate(digit,[{transform:'translateY(0)',opacity:1},{transform:`translateY(${-direction*100}%)`,opacity:0}],{duration:160,easing:'ease-in'}).finished;
   digit.textContent=`0${index+1}`;
   animate(digit,[{transform:`translateY(${direction*100}%)`,opacity:0},{transform:'translateY(0)',opacity:1}],{duration:320,easing:ease});
   await Promise.all(animations.map(a=>a.finished.catch(()=>{})));
  }else{digit.textContent=`0${index+1}`;}
  old.hidden=true;old.classList.remove('is-active');
  animations.forEach(a=>a.cancel());panel.style.zIndex='';panel.inert=false;
  current=index;prev.disabled=current===0;next.disabled=current===panels.length-1;
  transitioning=false;sizeStage();
 }
 prev.addEventListener('click',()=>update(current-1));next.addEventListener('click',()=>update(current+1));prev.disabled=true;
 root.querySelector('nav').addEventListener('keydown',e=>{if(e.key==='ArrowRight'&&current<2){e.preventDefault();update(current+1);}if(e.key==='ArrowLeft'&&current>0){e.preventDefault();update(current-1);}});
 new IntersectionObserver(es=>root.classList.toggle('lp-in-view',es[0].isIntersecting),{threshold:.1}).observe(root);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();});window.dispatchEvent(new Event('resize'));
})();



