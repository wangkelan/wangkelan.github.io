(() => {
 const section=document.querySelector('#task-entry-rules');if(!section)return;
 section.querySelector('h2').textContent='聊到招聘，不等于开始招聘';
 section.querySelector('.analysis-heading p').textContent='先厘清需求、核对草稿，再由用户确认发布。';
 section.querySelector('.analysis-rule-list')?.remove();section.querySelector('.analysis-note')?.remove();
 const doc='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h5"/></svg>';
 const visual=document.createElement('div');visual.className='jd-editorial';
 visual.innerHTML=`<div class="jd-scene" aria-label="AI 整理岗位草稿，用户核对后确认发布的产品界面展示"><div class="jd-context"><img src="product/assets/imgGroup1.svg" alt="xMatrix"><span>讨论研发团队的招聘计划</span></div><div class="jd-origin"><div class="jd-prompt">帮我整理一个 AI 全栈工程师的招聘需求。</div><div class="jd-author"><img src="product/assets/flow-imgAvatar.svg" alt=""><strong>xMatrix</strong></div><p class="jd-answer">已整理好岗位要求，请核对并完善后发布。</p><article class="jd-compact"><div class="jd-bar"><span>${doc}发布职位</span><small>待完善</small></div><h3>AI 全栈工程师</h3><dl><div><dt>工作城市</dt><dd>成都</dd></div><div><dt>薪资范围</dt><dd>待补充</dd></div><div><dt>职位类型</dt><dd>全职</dd></div><div><dt>经验/学历</dt><dd>3–5 年 · 本科</dd></div></dl><div class="jd-card-bottom"><small>岗位要求已整理</small><span class="jd-button">查看并完善</span></div></article></div><article class="jd-review"><div class="jd-review-title"><span>${doc}发布职位</span><small>AI 全栈工程师</small></div><div class="jd-review-columns"><div class="jd-copy"><h4>职位描述</h4><div class="jd-paper"><span>岗位职责</span><h3>AI 全栈工程师</h3><p>负责企业 AI 应用开发，具备前后端协作经验，能够将模型能力接入实际业务流程。</p></div></div><div class="jd-details"><h4>岗位信息</h4><div class="jd-display-field"><span>职位名称</span><div>AI 全栈工程师</div></div><div class="jd-display-field"><span>工作城市</span><div>成都</div></div><div class="jd-paired"><div class="jd-display-field"><span>工作经验</span><div>3–5 年</div></div><div class="jd-display-field"><span>学历</span><div>本科</div></div></div><div class="jd-display-field jd-missing"><span>薪资范围（元/月）</span><div>待补充</div></div></div></div><div class="jd-review-bottom"><span>核对完成后，再确认发布</span><span class="jd-button">确认并发布</span></div></article></div><ol class="jd-takeaways"><li><span>01</span><div><h3>信息不足，先讨论</h3><p>保留缺口，不替用户猜测。</p></div></li><li><span>02</span><div><h3>AI 整理，用户校对</h3><p>逐项检查，随时修改草稿。</p></div></li><li><span>03</span><div><h3>确认后，建立任务</h3><p>推荐、人选判断与反馈归属于同一岗位。</p></div></li></ol>`;
 section.querySelector('.analysis-heading').after(visual);

 visual.querySelector('.jd-takeaways').remove();
 const scene=visual.querySelector('.jd-scene'),origin=visual.querySelector('.jd-origin'),review=visual.querySelector('.jd-review');
 origin.prepend(visual.querySelector('.jd-context'));
 const productLayer=document.createElement('div');productLayer.className='jd-product-layer';
 scene.prepend(productLayer);productLayer.append(origin,review);
 scene.tabIndex=0;scene.setAttribute('role','region');scene.setAttribute('aria-label','岗位草稿与信息核对展示，左右方向键切换视角');
 const detail=review.querySelector('.jd-details');
 const paper=review.querySelector('.jd-paper');
 review.querySelector('.jd-review-columns').replaceWith(paper,detail);
 review.querySelector('.jd-review-title small').remove();
 review.querySelector('.jd-review-bottom .jd-button').textContent='确认发布';
 origin.querySelector('.jd-compact').setAttribute('aria-label','对话中的 AI 全栈工程师岗位草稿');
 review.setAttribute('aria-label','同一岗位草稿的展开核对视图');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 760px)');
 let current=0,target=0,raf=0,lastTime=0;
 function paint(){scene.style.setProperty('--jd-focus',current);scene.dataset.view=current>.5?'review':'conversation';syncRibbonMargins();}
 function tick(t){const dt=Math.min(50,t-lastTime||16);lastTime=t;current+=(target-current)*(1-Math.exp(-dt/190));if(Math.abs(target-current)<.001)current=target;paint();if(current!==target)raf=requestAnimationFrame(tick);else{raf=0;lastTime=0;}}
 function move(value){target=value;if(reduced.matches){cancelAnimationFrame(raf);raf=0;current=target;paint();}else if(!raf)raf=requestAnimationFrame(tick);}
 scene.addEventListener('pointermove',e=>{if(mobile.matches||e.pointerType!=='mouse'||e.buttons)return;const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(x>.72)move(1);else if(x<.36)move(0);});
 scene.addEventListener('keydown',e=>{if(e.target!==scene)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:0);}});
 // Follow the exposed top/left space, including while the product views move.
 function syncRibbonMargins(){
  const stage=scene.getBoundingClientRect(),back=origin.getBoundingClientRect(),front=review.getBoundingClientRect();
  const top=Math.max(0,Math.min(back.top,front.top)-stage.top),left=Math.max(0,Math.min(back.left,front.left)-stage.left);
  scene.style.setProperty('--jd-ribbon-top',top+'px');
  scene.style.setProperty('--jd-ribbon-left',left+'px');
  return {top,left};
 }
 const accents=document.createElement('div');accents.className='jd-pointer-trail';accents.setAttribute('aria-hidden','true');scene.append(accents);
 const colors=['#7c8b62','#a1b48a','#c3a477','#91aaa1','#b4a0af'];
 let previous=null,lastEmit=0,serial=0;
 function clearAccents(){accents.querySelectorAll('i').forEach(el=>{el.getAnimations().forEach(a=>a.cancel());el.remove();});previous=null;}
 scene.addEventListener('pointerenter',e=>{previous={x:e.clientX,y:e.clientY};lastEmit=0;});
 scene.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||e.buttons||mobile.matches||reduced.matches)return;
  const r=scene.getBoundingClientRect(),localX=e.clientX-r.left,localY=e.clientY-r.top;
  const margin=syncRibbonMargins();
  const inMargin=localX>=0&&localY>=0&&localX<=r.width&&localY<=r.height&&(localY<margin.top||localX<margin.left);
  if(!inMargin||e.target.closest('.jd-origin,.jd-review')){clearAccents();return;}
  if(!previous){previous={x:e.clientX,y:e.clientY};return;}
  const dx=e.clientX-previous.x,dy=e.clientY-previous.y,d=Math.hypot(dx,dy),now=performance.now();
  if(d<24||now-lastEmit<55)return;
  const ux=dx/d,uy=dy/d,n=serial++,side=n%2?1:-1;
  const x=e.clientX-r.left-ux*15-uy*side*7,y=e.clientY-r.top-uy*15+ux*side*7;
  previous={x:e.clientX,y:e.clientY};lastEmit=now;
  if(accents.childElementCount>=12){const old=accents.firstElementChild;old.getAnimations().forEach(a=>a.cancel());old.remove();}
  const el=document.createElement('i');el.style.left=x+'px';el.style.top=y+'px';el.style.background=colors[n%colors.length];el.style.height=(10+n%3*2)+'px';accents.append(el);
  const angle=Math.atan2(dy,dx)*180/Math.PI+side*22;
  const animation=el.animate([
   {opacity:0,transform:`translate(-50%,-50%) rotate(${angle}deg) scale(.7)`},
   {opacity:.8,transform:`translate(-50%,-50%) rotate(${angle+side*12}deg) scale(1)`,offset:.12},
   {opacity:.5,transform:`translate(${-ux*12-uy*side*10}px,${-uy*12+ux*side*10+12}px) rotate(${angle+side*42}deg) scale(.9)`,offset:.6},
   {opacity:0,transform:`translate(${-ux*22-uy*side*16}px,${-uy*22+ux*side*16+26}px) rotate(${angle+side*70}deg) scale(.5)`}
  ],{duration:820,easing:'ease-out'});
  animation.onfinish=()=>el.remove();
 });
 scene.addEventListener('pointerleave',()=>{previous=null;});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearAccents();});
 reduced.addEventListener('change',()=>{move(target);clearAccents();});mobile.addEventListener('change',clearAccents);new ResizeObserver(syncRibbonMargins).observe(scene);paint();
})();
