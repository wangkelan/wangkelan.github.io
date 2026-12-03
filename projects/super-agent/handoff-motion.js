(()=>{
 const section=document.querySelector('#handoff-design');if(!section)return;
 const sources=[...section.querySelectorAll('.process-sheet .process-preview>div')];if(sources.length!==4)return;
 const demo=document.createElement('div');demo.className='handoff-demo';
 demo.innerHTML=`<div class="hm-stage" role="img" aria-label="旧版协作流程演示：选择候选人、微信反馈、协调时间、人工回填"><div class="hm-platform"><b>xMatrix</b><span>人才评估</span></div><div class="hm-scenes"></div><div class="hm-transfer" aria-hidden="true"><strong>陈知行</strong><span>AI 全栈工程师 · 7 年经验</span><small>xMatrix · 候选人分享</small></div><div class="hm-cursor" aria-hidden="true"><svg viewBox="0 0 28 32"><path d="M3 2v23l6-6 5 11 5-2-5-10h9Z" fill="#7c8b62" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><span class="hm-pointer-label">交付人员<span>演示</span></span><i></i></div><div class="hm-note" aria-live="off"></div></div><div class="hm-controls"><div class="hm-steps" aria-label="选择演示步骤"></div><div class="hm-playback"><button type="button" class="hm-toggle">播放</button><button type="button" class="hm-replay">重播</button></div></div>`;
 section.querySelector('.handoff-heading').after(demo);
 const names=['选择人选','微信反馈','协调时间','人工回填'];
 const notes=['交付人员筛选人选，分享给客户','用人方在微信群反馈判断','交付人员往返确认双方时间','回到产品，手动维护招聘状态'];
 const panels=sources.map((source,i)=>{const el=document.createElement('div');el.className='hm-scene';el.dataset.scene=i;const ui=source.cloneNode(true);ui.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));ui.querySelectorAll('[tabindex]').forEach(n=>n.removeAttribute('tabindex'));el.append(ui);el.inert=true;demo.querySelector('.hm-scenes').append(el);return el;});
 const cuts=[0,2800,8800,21400,25700];
 const steps=names.map((name,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<span>${String(i+1).padStart(2,'0')}</span>${name}<i></i>`;b.onclick=()=>{time=cuts[i]+(playing?0:(cuts[i+1]-cuts[i])*.83);ended=false;render();};demo.querySelector('.hm-steps').append(b);return b;});
 const stage=demo.querySelector('.hm-stage'),cursor=demo.querySelector('.hm-cursor'),toggle=demo.querySelector('.hm-toggle');
 const share=panels[0].querySelector('.handoff-share');share.textContent='分享至微信';share.classList.add('hm-action');
 const record=panels[3].querySelector('.handoff-share');record.textContent='保存更新';record.classList.add('hm-action');
 const result=panels[3].querySelector('.handoff-state strong');
 const platform=demo.querySelector('.hm-platform'),transfer=demo.querySelector('.hm-transfer');
 const message=panels[1].querySelector('.wx-self p'),messageText=message.textContent;
 const composer=document.createElement('div');composer.className='hm-composer';composer.innerHTML='<span></span><b>发送</b>';panels[1].querySelector('.wx-main').append(composer);
 const typed=composer.querySelector('span');
 const fields=[...panels[3].querySelectorAll('.handoff-facts dd')];const values=fields.map(n=>n.textContent);
 // Separate conversations preserve the consultant's context-switching burden.
 const relay=document.createElement('div');relay.className='hm-relay';
 const outgoing=text=>`<div class="wx-message wx-out wx-self"><div><p>${text}</p></div><span class="wx-avatar">周</span></div>`;
 const incoming=(name,text)=>`<div class="wx-message wx-in hm-relay-answer"><span class="wx-avatar">${name}</span><div><p>${text}</p></div></div>`;
 const relayTexts=['客户希望进一步沟通，工作日晚上方便吗？','候选人周三晚上方便，您看哪个时间合适？','和用人方确认了，周三 19:30 线上沟通。'];
 relay.innerHTML=`<aside class="hm-conversations"><div class="hm-chat-search">微信</div><div data-chat="candidate"><i>陈</i><span><b>陈知行</b><small>候选人</small></span></div><div data-chat="client"><i>群</i><span><b>招聘沟通群</b><small>用人方</small></span></div></aside><div class="hm-relay-main"><header><strong></strong><span></span></header><div class="hm-relay-viewport">${relayTexts.map((text,i)=>`<div class="hm-relay-conversation" data-conversation="${i}">${i===2?'<div class="hm-relay-history">'+outgoing(relayTexts[0])+incoming('陈','周三晚上可以。')+'</div>':''}<div class="hm-relay-sent">${outgoing(text)}</div>${i<2?incoming(i===0?'陈':'林',i===0?'周三晚上可以。':'周三 19:30，线上沟通。'):''}</div>`).join('')}</div><div class="hm-composer"><span></span><b>发送</b></div></div>`;
 panels[2].replaceChildren(relay);
 const relayViews=[...relay.querySelectorAll('.hm-relay-conversation')];
 const relayInput=relay.querySelector('.hm-composer>span');
 const previousChat=document.createElement('div');previousChat.className='hm-relay-conversation hm-relay-previous';previousChat.innerHTML=panels[1].querySelector('.wx-thread').innerHTML;relay.querySelector('.hm-relay-viewport').append(previousChat);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let time=0,playing=!reduced.matches,visible=false,ended=false,last=0,frame=0;
 const clamp=v=>Math.max(0,Math.min(1,v));
 const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
 const write=(el,text,progress)=>{const count=Math.floor(text.length*clamp(progress));const next=text.slice(0,count);if(el.textContent!==next)el.textContent=next;el.classList.toggle('is-typing',count>0&&count<text.length);};
 function render(){
  const found=cuts.findIndex((v,i)=>i<4&&time>=v&&time<cuts[i+1]);
  const index=found<0?3:found;
  const elapsed=time-cuts[index],duration=cuts[index+1]-cuts[index],local=elapsed/duration;
  const compact=stage.clientWidth<900,transition=reduced.matches?1:smooth(elapsed/700);
  demo.dataset.beat=index;demo.classList.toggle('hm-wechat',index===1||index===2);
  platform.querySelector('b').textContent=index===1||index===2?'微信':'xMatrix';
  platform.querySelector('span').textContent=['人才评估','招聘沟通群','双方时间确认','候选人管理 · 人工更新'][index];
  demo.querySelector('.hm-note').textContent=notes[index];
  panels.forEach((panel,i)=>{
   const active=i===index,leaving=i===index-1&&transition<1;
   panel.classList.toggle('is-active',active);panel.setAttribute('aria-hidden',String(!active));
   panel.style.visibility=active||leaving?'visible':'hidden';
   panel.style.opacity=active?smooth((transition-.18)/.82):leaving?1-smooth(transition/.65):0;
   // Platform changes travel horizontally; within WeChat, the conversation lifts into the next beat.
   const vertical=index===2;
   const delta=active?(1-transition)*90:leaving?-transition*100:0;
   panel.style.transform=`translate(${vertical?0:delta}px,${vertical?delta*.45:0}px) scale(${active?.96+.04*transition:1-.06*transition})`;
   if(active){const push=reduced.matches?0:smooth((elapsed-450)/1100);panel.firstElementChild.style.transformOrigin='50% 55%';panel.firstElementChild.style.transform=`scale(${1+push*(compact?.015:.13)})`;}
  });
  // A message is composed, sent, and then answered. No cursor acts on incoming messages.
  const chatTime=time-cuts[1];
  write(typed,messageText,(chatTime-1400)/1700);
  composer.classList.toggle('is-sent',chatTime>3250);
  message.style.opacity=chatTime>3250?'1':'0';
  panels[1].querySelector('.wx-client').classList.toggle('hm-reveal',chatTime>4100);
  const arrangeTime=Math.max(0,time-cuts[2]);
  const exchange=Math.min(2,Math.floor(arrangeTime/4200)),beat=arrangeTime-exchange*4200;
  const switched=beat>=850;
  const displayed=switched?exchange:exchange-1;
  const candidate=displayed===0||displayed===2;
  previousChat.classList.toggle('is-current',displayed<0);
  relay.querySelector('header strong').textContent=candidate?'陈知行':'招聘沟通群（3）';
  relay.querySelector('header span').textContent=candidate?'候选人私聊':'用人方群聊';
  relay.querySelectorAll('[data-chat]').forEach(row=>row.classList.toggle('is-current',row.dataset.chat===(candidate?'candidate':'client')));
  relayViews.forEach((view,i)=>{
   view.classList.toggle('is-current',i===displayed);
   view.querySelector('.hm-relay-sent').classList.toggle('is-visible',i<exchange||i===exchange&&beat>2550);
   const answer=view.querySelector(':scope > .hm-relay-answer');if(answer)answer.classList.toggle('is-visible',i<exchange||i===exchange&&beat>3100);
  });
  write(relayInput,relayTexts[exchange],(beat-1250)/1200);
  relay.querySelector('.hm-composer').classList.toggle('is-sent',beat>2550);
  if(index===2){
   platform.querySelector('span').textContent=candidate?'候选人私聊':'用人方群聊';
   demo.querySelector('.hm-note').textContent=['先问候选人，再把时间转述给用人方','换到用人方群里，重新组织同一件事','再切回候选人私聊，转达确认后的安排'][exchange];
  }
  // Establish who is being addressed before the camera follows the conversation.
  if(index===1||index===2){
   const cameraTime=index===1?elapsed:beat;
   const establish=1-smooth((cameraTime-1050)/1050);
   const settle=smooth(cameraTime/650);
   const ui=panels[index].firstElementChild;
   const strength=reduced.matches?0:compact?.12:1;
   const zoom=1+strength*(.09+.16*establish*settle);
   const panX=index===1?-ui.clientWidth*(zoom-1)*.5:-ui.clientWidth*(zoom-1)*.38;
   const panY=strength*(index===1?-20*establish*settle-12*(1-establish*settle):-32*establish*settle-14*(1-establish*settle));
   ui.style.transformOrigin='0 0';
   ui.style.transform=`translate(${panX}px,${panY}px) scale(${zoom})`;
   ui.style.setProperty('--context-focus',String(establish));
   if(index===2)relay.classList.toggle('is-establishing',cameraTime<1250);
  }
  const editTime=time-cuts[3];
  fields.forEach((el,i)=>write(el,values[i],(editTime-650-i*500)/450));
  result.textContent=editTime>2850?'已约好 · 待沟通':'待更新';record.textContent=editTime>2850?'已保存':'保存更新';
  demo.classList.toggle('hm-click',(index===2&&beat>=850&&beat<1050)||(index===0&&elapsed>1850&&elapsed<2050)||(index===3&&elapsed>2650&&elapsed<2850));
  // Only deliberate actions get a pointer: sharing, selecting a conversation, and saving.
  const cursorStart=index===0?1000:2050,cursorEnd=index===0?2200:3150;
  const switchingChat=index===2&&beat>250&&beat<1150;
  const showCursor=((index===0||index===3)&&elapsed>cursorStart&&elapsed<cursorEnd||switchingChat)&&!reduced.matches;
  cursor.style.opacity=showCursor?'1':'0';
  if(showCursor){
   const a=stage.getBoundingClientRect();
   let x,y;
   if(switchingChat){
    const to=relay.querySelector(`[data-chat="${exchange===1?'client':'candidate'}"]`).getBoundingClientRect();
    const from=relay.querySelector(`[data-chat="${exchange===1?'candidate':'client'}"]`).getBoundingClientRect();
    const move=smooth((beat-250)/550);
    x=from.left-a.left+from.width*.63+(to.left-from.left)*move;
    y=from.top-a.top+from.height*.48+(to.top-from.top)*move;
   }else{
    const b=(index===0?share:record).getBoundingClientRect(),move=smooth((elapsed-cursorStart)/650);
    x=b.left-a.left+b.width*.55+45*(1-move);y=b.top-a.top+b.height*.55+28*(1-move);
   }
   cursor.style.transform=`translate(${x}px,${y}px)`;
   cursor.classList.toggle('label-left',x>a.width-160);cursor.classList.toggle('label-above',switchingChat||y>a.height-100);
  }
  // The same candidate crosses the app boundary, landing as the shared WeChat card.
  const flight=clamp((time-2550)/1050);const flying=flight>0&&flight<1&&!reduced.matches;
  transfer.style.display=flying?'flex':'none';
  if(flying){const a=stage.getBoundingClientRect(),from=panels[0].querySelector('.handoff-person').getBoundingClientRect(),to=panels[1].querySelector('.wx-link').getBoundingClientRect();const mix=smooth(flight),width=Math.min(compact?260:380,a.width-40);const x=(from.left-a.left)*(1-mix)+(to.left-a.left)*mix,y=(from.top-a.top)*(1-mix)+(to.top-a.top)*mix-35*Math.sin(mix*Math.PI);transfer.style.width=width+'px';transfer.style.transform=`translate(${Math.max(12,Math.min(a.width-width-12,x))}px,${y}px) scale(${.94+.06*Math.sin(mix*Math.PI)})`;transfer.style.opacity=Math.min(1,flight*7,(1-flight)*7);}
  steps.forEach((b,i)=>{b.setAttribute('aria-current',i===index?'step':'false');b.style.setProperty('--progress',`${i<index?100:i===index?local*100:0}%`)});
  toggle.textContent=ended||time===0&&!playing?'播放':playing?'暂停':'继续';
 }
 function tick(now){if(playing&&visible&&!document.hidden){time=Math.min(25700,time+(last?Math.min(now-last,80):0));if(time>=25700){playing=false;ended=true;}}if(visible)render();last=now;frame=requestAnimationFrame(tick);}
 toggle.onclick=()=>{if(ended){time=0;ended=false;}playing=!playing;render();};
 demo.querySelector('.hm-replay').onclick=()=>{time=0;ended=false;playing=true;render();};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;last=0;},{threshold:.2}).observe(stage);
 reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;time=25000;render();}});
 if(reduced.matches)time=25000;
 render();frame=requestAnimationFrame(tick);
 window.addEventListener('pagehide',()=>cancelAnimationFrame(frame),{once:true});
 // The animation already contains the product evidence; close with a compact recap.
 const shelf=section.querySelector('.handoff-canvas');
 if(shelf){
  const recap=document.createElement('div');recap.className='handoff-recap';
  const captions=['在产品内筛选人选','在微信群反馈判断','由交付协调双方时间','回到系统手动更新'];
  recap.innerHTML=`<ol aria-label="旧版招聘协作流程">${captions.map((caption,i)=>`<li><img src="assets/handoff-comic-${i}.webp" alt="" width="640" height="554" loading="lazy"><p>${caption}</p></li>`).join('')}</ol><p class="handoff-recap-conclusion">判断与沟通发生在产品外，进展的一致性依赖交付人员持续跟进。</p>`;
  shelf.replaceWith(recap);
 }
})();
