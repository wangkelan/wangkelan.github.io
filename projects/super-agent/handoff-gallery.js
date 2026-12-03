(()=>{
const section=document.querySelector('.handoff-story');if(!section)return;
section.id='handoff-design';
const title=section.querySelector('#handoff-title');
if(title)title.innerHTML='<span class="handoff-title-prefix">旧版协作流程：</span><span class="handoff-title-line">在微信群沟通，</span><span class="handoff-title-line">再回系统更新</span>';

const original=section.querySelector('.journey');
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const person='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 22v-3a8 8 0 0 1 16 0v3"/></svg>';
const icon=paths=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const chevron=icon('<path d="m8 10 4 4 4-4"/>');
const more=icon('<circle cx="5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none"/>');
const menu=icon('<path d="M5 6h14M5 12h14M5 18h14"/>');
const smile=icon('<circle cx="12" cy="12" r="9"/><path d="M8 14a4.5 4.5 0 0 0 8 0M8.5 9h.01M15.5 9h.01"/>');
const folder=icon('<path d="M3 7h6l2 2h10v11H3Z"/>');
const scenes=[
 `<div class="handoff-product handoff-talent"><div class="handoff-window-head"><strong>人才评估</strong><span class="handoff-job-select">AI 全栈工程师${chevron}</span></div><div class="handoff-product-body"><div class="handoff-list-tools"><span>待处理 <b>12</b></span><span>感兴趣 <b>8</b></span><span>暂不考虑 <b>4</b></span></div><div class="handoff-list-label">候选人<span>匹配指数 ↓</span><span>AI 测评</span></div>${['陈知行','许安','吴博'].map((name,i)=>`<div class="handoff-person"><i>${person}</i><div><strong>${name}</strong><small>${7-i} 年经验 · 本科</small></div><b>${['93.1','91.2','88.5'][i]}</b><div class="handoff-test-status"><div>${[0,1,2,3].map(n=>`<i class="${i===1&&n===3?'is-pending':''}"></i>`).join('')}</div><small>${i===1?'3':'4'} / 4 已完成</small></div></div>`).join('')}<div class="handoff-share">分享至微信 ${arrow}</div></div></div>`,
 `<div class="handoff-chat wechat-window"><aside class="wx-rail" aria-label="微信"><div class="wx-account">周</div><svg class="wx-brand" viewBox="0 0 28 28" aria-label="微信"><path fill="currentColor" d="M11 4C5.5 4 2 7.4 2 11.3c0 2.2 1.2 4.1 3.2 5.4l-.8 2.8 3-1.5c1 .3 2.1.5 3.2.5-.5-1-.8-2-.8-3.2 0-4.1 3.8-7.4 8.6-7.4h.6C17.7 5.6 14.6 4 11 4Z"/><path fill="currentColor" d="M18.6 9.5c-4.4 0-7.6 2.8-7.6 6.1 0 3.4 3.2 6.2 7.6 6.2 1 0 1.8-.1 2.6-.4l2.5 1.3-.6-2.3c1.8-1.1 2.9-2.9 2.9-4.8 0-3.3-3.2-6.1-7.4-6.1Z"/><g fill="#e8e8e8"><circle cx="8" cy="10" r="1"/><circle cx="14" cy="10" r="1"/><circle cx="16" cy="14" r=".9"/><circle cx="21" cy="14" r=".9"/></g></svg><div class="wx-contacts">${person}</div><span class="wx-menu">${menu}</span></aside><div class="wx-main"><header class="wx-head"><strong>招聘沟通群<span>（3）</span></strong><span class="wx-more" aria-hidden="true">${more}</span></header><div class="wx-thread"><time>14:32</time><div class="wx-message wx-out wx-self"><div><p>这位有企业应用交付经验，您看看是否值得进一步沟通。</p><div class="wx-link" tabindex="0"><strong>陈知行｜AI 全栈工程师</strong><span>7 年经验 · 企业 AI 应用交付</span><footer><b>×</b> xMatrix · 候选人分享</footer></div></div><span class="wx-avatar" aria-label="我，交付顾问周宁">周</span></div><div class="wx-message wx-in wx-client"><span class="wx-avatar">林</span><div><small>林 · 客户</small><p>可以聊聊，想重点了解他在项目中负责的部分。</p></div></div></div><div class="wx-compose"><div class="wx-tools" aria-hidden="true"><span>${smile}</span><span>${folder}</span><span>${more}</span></div><span class="wx-send">发送(S)</span></div></div></div>`,
 `<div class="handoff-coordination"><div class="handoff-contact"><strong>联系候选人</strong><p>客户希望进一步沟通，工作日晚上方便吗？</p><div>周三晚上可以。</div><small>确认意愿与可沟通时间</small></div><div class="handoff-connecting">${arrow}</div><div class="handoff-schedule"><strong>与客户确认安排</strong><p>候选人周三晚上方便，您看哪个时间合适？</p><div class="handoff-time"><span>周三</span><b>19:30</b><small>线上沟通</small></div></div></div>`,
 `<div class="handoff-product"><div class="handoff-window-head"><strong>候选人管理</strong><span>交付人员同步</span></div><div class="handoff-product-body"><div class="handoff-record"><i>${person}</i><div><strong>陈知行</strong><span>AI 全栈工程师</span></div></div><div class="handoff-state"><span>可以考虑</span>${arrow}<strong>已约好 · 待沟通</strong></div><dl class="handoff-facts"><div><dt>沟通时间</dt><dd>周三 19:30</dd></div><div><dt>沟通方式</dt><dd>线上沟通</dd></div><div><dt>关注问题</dt><dd>项目中承担的具体职责</dd></div></dl><div class="handoff-share">外部沟通结果回到系统</div></div></div>`
];
scenes[2]='<div class="handoff-coordination-window"><div class="handoff-window-head"><strong>沟通安排</strong><span>交付人员 · 客户 · 候选人</span></div>'+scenes[2]+'</div>';
const source=[...original.querySelectorAll('.journey-stop')];
const shelf=document.createElement('div');shelf.className='process-shelf process-canvas handoff-canvas';
shelf.innerHTML=`<div class="process-gallery" tabindex="0" aria-label="横向浏览约面流程">${source.map((s,i)=>`<article class="process-sheet process-sheet-${i}"><div class="process-preview">${scenes[i]}</div><div class="process-sheet-copy"><h3>${s.querySelector('button strong').textContent}</h3><p>${s.querySelector('.journey-detail p').textContent}</p></div></article>`).join('')}</div><div class="process-gallery-controls"><button type="button" class="process-prev" aria-label="上一个工作现场">${arrow}</button><button type="button" class="process-next" aria-label="下一个工作现场">${arrow}</button></div>`;
original.hidden=true;original.after(shelf);
shelf.querySelector('.process-sheet-1 h3').textContent='在微信群中，与客户确认意向';
shelf.querySelector('.process-sheet-1 .process-sheet-copy p').textContent='交付人员分享候选人，用人方在群内反馈是否进一步沟通。';
section.querySelector('.journey-caption').remove();
// A static editorial sequence: every work scene remains available to read.
section.classList.add('handoff-static');
shelf.querySelector('.process-gallery-controls').remove();
const rail=shelf.querySelector('.process-gallery');
rail.removeAttribute('tabindex');
rail.setAttribute('aria-label','约面流程：产品筛选、微信沟通、协调时间、回到产品');
const groups=[
 {title:'判断发生在产品之外',text:'评估结果留在产品里，用人方的判断却发生在微信群。交付人员需要分享候选人，再把两边的信息接起来。',items:[0,1]},
 {title:'约面进展依赖人工接力',text:'确认意向后，交付人员还要在客户与候选人之间协调时间，再手动更新产品中的状态。信息能否保持一致，依赖人的持续跟进。',items:[2,3]}
];
const sheets=[...rail.querySelectorAll('.process-sheet')];
rail.classList.add('handoff-evidence');
groups.forEach(group=>{
 const block=document.createElement('section');block.className='handoff-observation';
 const heading=document.createElement('h3');heading.textContent=group.title;
 const paragraph=document.createElement('p');paragraph.textContent=group.text;
 const pair=document.createElement('div');pair.className='handoff-evidence-pair';
 group.items.forEach(i=>{
  sheets[i].querySelector('.process-sheet-copy').remove();
  const intro=document.createElement('div');intro.className='comic-intro';
  const art=document.createElement('img');art.src=`assets/handoff-comic-${i}.webp`;art.alt='';art.width=640;art.height=554;art.loading='lazy';
  const caption=document.createElement('h4');caption.textContent=['这位候选人，值得进一步了解','把人选发到群里，听听客户的判断','两边确认，才能约定一个时间','最后，还要回到系统更新'][i];
  intro.append(art,caption);sheets[i].prepend(intro);pair.append(sheets[i]);
 });
 block.append(heading,paragraph,pair);rail.append(block);
});
const pin=document.createElement('div');pin.className='handoff-pin';
section.insertBefore(pin,section.firstChild);
pin.append(section.querySelector('.handoff-heading'),shelf);
})();
