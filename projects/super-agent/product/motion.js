/* Motion patterns adapted from Motion Primitives: shared selection and short presence transitions.
   Vanilla Web Animations implementation; no external runtime or service calls. */
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ease='cubic-bezier(.22,1,.36,1)';
 const animate=(el,frames,duration=220)=>{if(!el||reduced.matches)return;return el.animate(frames,{duration,easing:ease})};
 const enter=el=>animate(el,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}]);
 const originalRender=renderThread;
 renderThread=function(){
  const oldCard=thread.querySelector('.thread-stream .candidate-card');
  const oldId=oldCard?.dataset.candidate,oldColor=oldCard&&getComputedStyle(oldCard).backgroundColor;
  const oldDrawer=thread.querySelector('.candidate-drawer:not([data-exiting])');
  const oldWidth=oldDrawer?.offsetWidth||0;
  const oldTab=thread.querySelector('[data-status][aria-selected=true]')?.dataset.status;
  const oldLine=thread.querySelector('.drawer-tabs [aria-selected=true]');
  const oldX=oldLine?.offsetLeft,oldW=oldLine?.offsetWidth;
  const previousFocus=document.activeElement?.id,focusedStatus=document.activeElement?.dataset.status;
  originalRender();
  const card=thread.querySelector('.thread-stream .candidate-card'),drawer=thread.querySelector('.candidate-drawer');
  if(oldId&&card?.dataset.candidate!==oldId)enter(card);
  else if(card&&oldColor&&oldColor!==getComputedStyle(card).backgroundColor)animate(card,[{backgroundColor:oldColor},{backgroundColor:getComputedStyle(card).backgroundColor}],260);
  if(drawer&&!oldWidth)animate(drawer,[{width:'0px',opacity:0},{width:drawer.offsetWidth+'px',opacity:1}],260);
  if(!drawer&&oldDrawer&&!reduced.matches){
   oldDrawer.dataset.exiting='true';oldDrawer.setAttribute('aria-hidden','true');oldDrawer.inert=true;oldDrawer.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));thread.append(oldDrawer);
   const a=animate(oldDrawer,[{width:oldWidth+'px',opacity:1},{width:'0px',opacity:0}],200);a.finished.catch(()=>{}).then(()=>oldDrawer.remove());
  }
  if(drawer&&oldTab&&oldTab!==candidateTab){enter(drawer.querySelector('.drawer-cards'));const selected=drawer.querySelector('[aria-selected=true]');if(selected&&oldX!=null&&!reduced.matches){const line=document.createElement('span');line.className='moving-tab-line';const tabs=drawer.querySelector('.drawer-tabs');tabs.append(line);line.style.left=selected.offsetLeft+'px';line.style.width=selected.offsetWidth+'px';selected.style.borderBottomColor='transparent';const a=animate(line,[{transform:`translateX(${oldX-selected.offsetLeft}px) scaleX(${oldW/selected.offsetWidth})`},{transform:'translateX(0) scaleX(1)'}],220);a.finished.catch(()=>{}).then(()=>{line.remove();selected.style.borderBottomColor=''})}}
  if(focusedStatus)thread.querySelector(`[data-status="${focusedStatus}"]`)?.focus({preventScroll:true});
  if(previousFocus&&['prev-person','next-person','show-candidates'].includes(previousFocus)){const target=thread.querySelector('#'+previousFocus);if(target&&!target.disabled)target.focus({preventScroll:true})}
 };
 const showDialog=dialog,hideDialog=closeDialog;let closing=false,dialogVersion=0;
 dialog=function(...args){dialogVersion++;closing=false;modal.style.pointerEvents='';modal.getAnimations().forEach(a=>a.cancel());showDialog(...args);animate(modal,[{opacity:0},{opacity:1}],160);animate(modal.firstElementChild,[{opacity:0,transform:'translateY(8px) scale(.985)'},{opacity:1,transform:'translateY(0) scale(1)'}],220)};
 closeDialog=function(){if(closing||modal.classList.contains('hidden'))return;if(reduced.matches){hideDialog();return}closing=true;const version=dialogVersion;const child=modal.firstElementChild;animate(child,[{opacity:1,transform:'translateY(0) scale(1)'},{opacity:0,transform:'translateY(4px) scale(.99)'}],120);const a=animate(modal,[{opacity:1},{opacity:0}],120);a.finished.catch(()=>{}).then(()=>{if(version!==dialogVersion)return;if(closing)hideDialog();closing=false;modal.style.pointerEvents=''})};
 const drawReport=renderReport;
 renderReport=function(...args){const previous=report.querySelector('.report-tabs .active')?.textContent;const hadFocus=document.activeElement?.closest('.report-tabs');drawReport(...args);const selected=report.querySelector('.report-tabs .active');if(previous&&selected?.textContent!==previous&&!report.classList.contains('hidden')){enter(report.querySelector('.report-body'));if(hadFocus)selected.focus({preventScroll:true})}};
 const showReport=openReport;openReport=function(...args){showReport(...args);report.getAnimations().forEach(a=>a.cancel());animate(report,[{opacity:0,transform:'translateX(12px)'},{opacity:1,transform:'translateX(0)'}],220)};
 // One background moves between radio choices instead of toggling two separate fills.
 const setup=()=>document.querySelectorAll('.radio-row:not([data-motion])').forEach(row=>{
  row.dataset.motion='true';const plate=document.createElement('span');plate.className='selection-plate';plate.setAttribute('aria-hidden','true');row.prepend(plate);
  const update=()=>{const label=row.querySelector('input:checked')?.closest('label');if(!label)return;plate.style.width=label.offsetWidth+'px';plate.style.height=label.offsetHeight+'px';plate.style.transform=`translate(${label.offsetLeft}px,${label.offsetTop}px)`};
  update();row.addEventListener('change',update);const ro=new ResizeObserver(()=>{if(!row.isConnected){ro.disconnect();return}update()});ro.observe(row);
 });
 new MutationObserver(setup).observe(document.body,{childList:true,subtree:true});setup();
})();




// Keep disclosure content present throughout its height transition, including reversals.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const sidebar=document.querySelector('.sidebar');
 const collapse=document.getElementById('collapse'),restore=document.getElementById('restore');
 collapse.onclick=()=>{document.body.classList.add('collapsed');sidebar.inert=true;sidebar.setAttribute('aria-hidden','true');restore.focus({preventScroll:true})};
 restore.onclick=()=>{document.body.classList.remove('collapsed');sidebar.inert=false;sidebar.removeAttribute('aria-hidden');collapse.focus({preventScroll:true})};
 const running=new WeakMap();
 document.querySelectorAll('.group-head').forEach(button=>button.onclick=()=>{
  const list=document.getElementById(button.getAttribute('aria-controls'));
  const opening=button.getAttribute('aria-expanded')!=='true';
  const from=list.offsetHeight;
  const prior=running.get(list);if(prior)prior.cancel();
  button.setAttribute('aria-expanded',String(opening));
  list.classList.remove('hidden');list.inert=!opening;
  if(reduced.matches){list.classList.toggle('hidden',!opening);return}
  const to=opening?list.offsetHeight:0;
  const animation=list.animate([{height:from+'px',opacity:opening?.5:1},{height:to+'px',opacity:opening?1:0}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
  running.set(list,animation);
  list.style.overflow='hidden';
  animation.finished.then(()=>{if(running.get(list)!==animation)return;list.classList.toggle('hidden',!opening);animation.cancel();running.delete(list);list.style.overflow=''}).catch(()=>{});
 });
})();

(() => {
 const composer=document.getElementById('composer'),prompt=document.getElementById('prompt');
 const update=()=>{const expanded=composer.contains(document.activeElement)||!!prompt.value.trim();composer.classList.toggle('is-expanded',expanded);document.body.classList.toggle('composer-expanded',expanded)};
 composer.addEventListener('focusin',update);
 composer.addEventListener('focusout',()=>requestAnimationFrame(update));
 prompt.addEventListener('input',update);
 composer.addEventListener('click',e=>{if(e.target===composer)prompt.focus()});
 prompt.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();composer.requestSubmit()}if(e.key==='Escape'){prompt.blur();update()}});
 update();
})();
