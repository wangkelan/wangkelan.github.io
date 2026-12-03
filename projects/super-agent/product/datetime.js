/* Local calendar and time controls; native inputs remain the form's data source. */
(()=>{
 let active=null;
 const pad=n=>String(n).padStart(2,'0');
 const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
 const icon=type=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${type==='date'?'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4m8-4v4M4 10h16"/>':'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'}</svg>`;
 function close(focus=false){if(!active)return;const {panel,trigger}=active;active=null;panel.remove();trigger.setAttribute('aria-expanded','false');if(focus&&trigger.isConnected)trigger.focus()}
 function enhance(input){
  if(input.dataset.picker)return;input.dataset.picker='true';
  const wrap=document.createElement('div');wrap.className='datetime-control';input.before(wrap);wrap.append(input);input.hidden=true;input.tabIndex=-1;
  const trigger=document.createElement('button');trigger.type='button';trigger.className='datetime-trigger';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-label',input.getAttribute('aria-label')|| (input.type==='date'?'日期':'时间'));wrap.append(trigger);
  const sync=()=>{trigger.innerHTML=`<span>${input.value?(input.type==='date'?input.value.replaceAll('-','/'):input.value):'请选择'}</span>${icon(input.type)}`;trigger.disabled=input.disabled};sync();input.addEventListener('change',sync);
  trigger.onclick=()=>{if(active?.trigger===trigger){close(true);return}close();document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
   const panel=document.createElement('div');panel.className='datetime-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label',input.type==='date'?'选择日期':'选择时间');document.body.append(panel);active={panel,trigger};trigger.setAttribute('aria-expanded','true');
   const commit=value=>{input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}))};
   const position=()=>{const r=trigger.getBoundingClientRect(),h=panel.offsetHeight;panel.style.left=Math.max(8,Math.min(r.left,innerWidth-panel.offsetWidth-8))+'px';panel.style.top=(r.bottom+8+h>innerHeight-8?Math.max(8,r.top-h-8):r.bottom+8)+'px'};
   if(input.type==='date'){
    let month=new Date((input.value||iso(new Date()))+'T12:00:00');month.setDate(1);
    const render=()=>{panel.innerHTML=`<div class="calendar-head"><button type="button" aria-label="上个月">‹</button><strong>${month.getFullYear()} 年 ${month.getMonth()+1} 月</strong><button type="button" aria-label="下个月">›</button></div><div class="calendar-week">${['一','二','三','四','五','六','日'].map(x=>`<span>${x}</span>`).join('')}</div><div class="calendar-days"></div>`;
     panel.querySelectorAll('.calendar-head button').forEach((b,i)=>b.onclick=()=>{month.setMonth(month.getMonth()+(i?1:-1));render();panel.querySelectorAll('.calendar-head button')[i].focus()});
     const start=new Date(month);start.setDate(1-(month.getDay()+6)%7);const grid=panel.querySelector('.calendar-days');
     for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const value=iso(d),b=document.createElement('button');b.type='button';b.textContent=d.getDate();b.setAttribute('aria-label',value);b.setAttribute('aria-pressed',String(value===input.value));b.classList.toggle('outside-month',d.getMonth()!==month.getMonth());if(value===iso(new Date()))b.classList.add('today');b.disabled=!!(input.min&&value<input.min||input.max&&value>input.max);b.onclick=()=>{commit(value);close(true)};grid.append(b)}position();};render();
    (panel.querySelector('[aria-pressed=true]:not(:disabled)')||panel.querySelector('.calendar-days button:not(:disabled)')).focus();
   }else{
    let [hour,minute]=(input.value||'09:00').split(':');
    panel.classList.add('time-panel');panel.innerHTML='<div class="time-columns"><div><span class="time-column-label">时</span><div class="time-list" role="listbox" aria-label="小时"></div></div><div><span class="time-column-label">分</span><div class="time-list" role="listbox" aria-label="分钟"></div></div></div><div class="time-picker-footer"><button type="button" class="time-done">确定</button></div>';
    const lists=panel.querySelectorAll('.time-list');const step=Math.max(1,Math.min(60,Number(input.step||60)/60));
    lists.forEach((list,col)=>{const values=col?Array.from({length:Math.ceil(60/step)},(_,i)=>pad(i*step)):Array.from({length:24},(_,i)=>pad(i));if(col&&!values.includes(minute))values.push(minute),values.sort();for(const value of values){const b=document.createElement('button');b.type='button';b.textContent=value;b.setAttribute('role','option');b.setAttribute('aria-selected',String(value===(col?minute:hour)));b.onclick=()=>{if(col)minute=value;else hour=value;list.querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));commit(hour+':'+minute)};list.append(b)}});
    panel.querySelector('.time-done').onclick=()=>close(true);position();lists.forEach(list=>{const b=list.querySelector('[aria-selected=true]');list.scrollTop=b.offsetTop-list.offsetTop-list.clientHeight/2+b.offsetHeight/2});lists[0].querySelector('[aria-selected=true]').focus({preventScroll:true});
   }
  };
 }
 document.addEventListener('pointerdown',e=>{if(active&&!active.panel.contains(e.target)&&!active.trigger.contains(e.target))close()},true);
 document.addEventListener('keydown',e=>{if(!active)return;const {panel}=active;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close(true);return}if(e.key==='Tab'){e.stopImmediatePropagation();const buttons=[...panel.querySelectorAll('button:not(:disabled)')];const i=buttons.indexOf(document.activeElement);if(e.shiftKey&&i===0||!e.shiftKey&&i===buttons.length-1){e.preventDefault();buttons[e.shiftKey?buttons.length-1:0].focus()}return}if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key)){const grid=document.activeElement.closest('.time-list,.calendar-days');if(!grid)return;e.preventDefault();e.stopImmediatePropagation();const buttons=[...grid.querySelectorAll('button')],i=buttons.indexOf(document.activeElement),delta=e.key==='ArrowDown'?(grid.classList.contains('calendar-days')?7:1):e.key==='ArrowUp'?(grid.classList.contains('calendar-days')?-7:-1):e.key==='ArrowLeft'?-1:1;let next=e.key==='Home'?0:e.key==='End'?buttons.length-1:i+delta;while(next>=0&&next<buttons.length&&buttons[next].disabled)next+=Math.sign(delta);buttons[next]?.focus()}},true);
 window.addEventListener('resize',()=>close());document.addEventListener('scroll',e=>{if(active&&!active.panel.contains(e.target))close()},true);
 const scan=()=>{document.querySelectorAll('input[type=date],input[type=time]').forEach(enhance);if(active&&(!active.trigger.isConnected||!active.trigger.getClientRects().length))close()};new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});scan();
})();
