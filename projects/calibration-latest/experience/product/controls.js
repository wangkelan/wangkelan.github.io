/* One select surface for forms and filters; native values remain the data source. */
(() => {
  let active=null,serial=0;
  function close(restore=false){if(!active)return;const {trigger,menu}=active;menu.remove();trigger.setAttribute('aria-expanded','false');active=null;if(restore&&trigger.isConnected)trigger.focus({preventScroll:true})}
  function enhance(select){
    if(select.dataset.enhanced)return;select.dataset.enhanced='true';
    const wrapper=document.createElement('div');wrapper.className='select-control';
    select.before(wrapper);wrapper.append(select);select.hidden=true;select.tabIndex=-1;
    const trigger=document.createElement('button');trigger.type='button';trigger.className='select-trigger';
    const label=select.getAttribute('aria-label')||select.labels?.[0]?.textContent||'选择';
    trigger.setAttribute('aria-label',label.trim());trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
    const id='select-menu-'+(++serial);trigger.setAttribute('aria-controls',id);
    const value=document.createElement('span'),arrow=document.createElement('img');arrow.src='product/assets/imgIconChevronDown.svg';arrow.alt='';arrow.width=16;arrow.height=16;trigger.append(value,arrow);wrapper.append(trigger);
    const sync=()=>{value.textContent=select.selectedOptions[0]?.textContent||'';trigger.disabled=select.disabled};sync();select.addEventListener('change',sync);
    if(select.id){const labelEl=document.querySelector('label[for="'+select.id+'"]');if(labelEl)labelEl.addEventListener('click',e=>{e.preventDefault();trigger.focus()})}
    function open(){
      if(active?.trigger===trigger){close(true);return}close();
      const menu=document.createElement('div');menu.className='select-menu';menu.id=id;menu.setAttribute('role','listbox');menu.setAttribute('aria-label',label);
      [...select.options].forEach(option=>{const item=document.createElement('button');item.type='button';item.className='select-option';item.setAttribute('role','option');item.setAttribute('aria-selected',String(option.selected));item.disabled=option.disabled;item.tabIndex=-1;
        const text=document.createElement('span');text.textContent=option.textContent;const check=document.createElement('span');check.className='option-check';check.setAttribute('aria-hidden','true');item.append(text,check);
        item.onclick=()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}));close(true)};menu.append(item);
      });document.body.append(menu);active={trigger,menu};trigger.setAttribute('aria-expanded','true');
      const rect=trigger.getBoundingClientRect();menu.style.width=rect.width+'px';menu.style.left=Math.max(8,Math.min(rect.left,innerWidth-rect.width-8))+'px';
      menu.style.maxHeight=Math.min(240,innerHeight-24)+'px';const h=menu.offsetHeight;
      menu.style.top=(rect.bottom+h+6<=innerHeight-8?rect.bottom+6:Math.max(8,rect.top-h-6))+'px';
      (menu.querySelector('[aria-selected=true]')||menu.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
    }
    trigger.onclick=open;trigger.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open()}};
  }
  document.addEventListener('keydown',e=>{
    if(!active)return;const {menu,trigger}=active;const options=[...menu.querySelectorAll('button:not(:disabled)')];let i=options.indexOf(document.activeElement);
    if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();i=e.key==='Home'?0:e.key==='End'?options.length-1:(i+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;options[i]?.focus();return}
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close(true)}
    if(e.key==='Tab'){close();trigger.focus();}
  },true);
  document.addEventListener('pointerdown',e=>{if(active&&!active.menu.contains(e.target)&&!active.trigger.contains(e.target))close()},true);
  document.addEventListener('scroll',e=>{if(active&&!active.menu.contains(e.target))close()},true);
  window.addEventListener('resize',()=>close());
  const scan=()=>{if(active&&(!active.trigger.isConnected||!active.trigger.getClientRects().length))close();document.querySelectorAll('select:not([data-enhanced])').forEach(enhance)};
  new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();

/* Shared Figma tooltip, kept outside scrolling containers. */
(() => {
 const tip=document.createElement('div');tip.id='product-tooltip';tip.className='product-tooltip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);
 let owner=null,timer=null;
 function hide(){clearTimeout(timer);if(owner){const ids=(owner.getAttribute('aria-describedby')||'').split(' ').filter(x=>x&&x!==tip.id);if(ids.length)owner.setAttribute('aria-describedby',ids.join(' '));else owner.removeAttribute('aria-describedby')}owner=null;tip.hidden=true;tip.classList.remove('visible')}
 function prepare(root){if(root.nodeType!==1)return;const nodes=[...(root.matches('[title]')?[root]:[]),...root.querySelectorAll('[title]')];nodes.forEach(el=>{if(el.getAttribute('title'))el.dataset.tooltip=el.getAttribute('title');el.removeAttribute('title')})}
 prepare(document.body);
 new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')prepare(r.target);else r.addedNodes.forEach(prepare)}if(owner&&!owner.isConnected)hide()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['title']});
 function target(el){return el.closest('[data-tooltip],button[aria-label]')}
 function show(el){
  if(!el?.isConnected||el.disabled)return;
  const text=el.dataset.tooltip||(!el.textContent.trim()?el.getAttribute('aria-label'):null);if(!text)return;
  const isTask=el.matches('.task,.thread-title');const label=el.querySelector('span')||el;
  if(isTask&&label.scrollWidth<=label.clientWidth)return;
  owner=el;tip.replaceChildren();tip.classList.toggle('task-tooltip',isTask);
  const name=document.createElement('span');name.textContent=text;tip.append(name);
  if(isTask&&el.matches('[data-job],.thread-title')){const meta=document.createElement('div');meta.className='tooltip-task-meta';const dot=document.createElement('img');dot.src='product/assets/tooltip-status.svg';dot.alt='';dot.width=5;dot.height=5;meta.append(dot,document.createTextNode('招聘任务 · 进行中'));tip.append(meta)}
  tip.hidden=false;tip.style.left='0px';tip.style.top='0px';
  const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;
  const isRail=!!el.closest('.rail');
  let x=isRail?r.right+12:isTask?r.right+10:r.left+(r.width-w)/2,y=isRail?r.top+(r.height-h)/2:isTask?r.top:r.top-h-8;
  if(y<8)y=r.bottom+8;x=Math.max(8,Math.min(x,innerWidth-w-8));y=Math.max(8,Math.min(y,innerHeight-h-8));
  tip.style.left=x+'px';tip.style.top=y+'px';el.setAttribute('aria-describedby',((el.getAttribute('aria-describedby')||'')+' '+tip.id).trim());requestAnimationFrame(()=>{if(owner===el)tip.classList.add('visible')});
 }
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const el=target(e.target);if(el===owner)return;hide();if(el)timer=setTimeout(()=>show(el),350)});
 document.addEventListener('pointerout',e=>{const el=target(e.target);if(el&&!el.contains(e.relatedTarget))hide()});
 document.addEventListener('focusin',e=>{const el=target(e.target);if(el?.matches(':focus-visible')){hide();show(el)}});
 document.addEventListener('focusout',hide);document.addEventListener('pointerdown',hide);document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});document.addEventListener('scroll',hide,true);window.addEventListener('resize',hide);window.addEventListener('blur',hide);
})();

// Reveal only the surface being scrolled; keep its gutter stable when hidden.
(()=>{
 const activity=new WeakMap();
 document.addEventListener('scroll',event=>{
  const el=event.target===document?document.documentElement:event.target;
  if(!(el instanceof HTMLElement))return;
  let state=activity.get(el);
  if(!state){state={timer:0,frame:0};activity.set(el,state)}
  clearTimeout(state.timer);cancelAnimationFrame(state.frame);
  el.classList.add('is-scrolling');el.style.setProperty('--scroll-thumb-opacity','.3');
  state.timer=setTimeout(()=>{
   el.classList.remove('is-scrolling');
   const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:220;
   const fade=now=>{
    const progress=duration?Math.min(1,(now-start)/duration):1;
    el.style.setProperty('--scroll-thumb-opacity',String(.3*(1-progress)));
    if(progress<1)state.frame=requestAnimationFrame(fade);
    else el.style.removeProperty('--scroll-thumb-opacity');
   };
   state.frame=requestAnimationFrame(fade);
  },800);
 },{capture:true,passive:true});
})();
