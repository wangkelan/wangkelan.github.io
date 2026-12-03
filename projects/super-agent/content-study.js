(()=>{
 const old=document.querySelector('#legacy-title');
 if(old){
  old.classList.add('content-legacy');
  const heading=old.querySelector('.reading-heading');
  heading.querySelector('h2').innerHTML='<span>有评估结果，</span><span>判断仍要跨页完成</span>';
  const label=document.createElement('p');label.className='legacy-section-name';label.textContent='旧版筛选';heading.prepend(label);
  const lead=document.createElement('p');lead.className='content-lead';lead.textContent='同一位候选人，分数、评估细项与追问分散在三个位置。用人方需要自己把信息连起来，才能决定是否继续沟通。';heading.append(lead);
  const layout=old.querySelector('.legacy-story-layout');
  const editorial=document.createElement('div');editorial.className='legacy-editorial';layout.prepend(editorial);editorial.append(heading,old.querySelector('.legacy-story-notes'));
  const names=['匹配分：知道排名','完整评估：寻找依据','Ask AI：继续追问'];
  const desc=['分数提供比较，却不能直接说明为什么适合这个岗位。','需要逐项阅读评分维度，再归纳与岗位相关的经历。','问答增加了信息，但仍需要回到列表和评估中核对。'];
  old.querySelectorAll('.legacy-story-note').forEach((a,i)=>{a.querySelector('button').textContent=names[i];a.querySelector('p').textContent=desc[i]});
 }
 const section=document.querySelector('#candidate-reading');if(!section)return;
 section.classList.add('content-candidate');
 section.querySelector('.chapter-opening h2').textContent='把下一步判断需要的信息，放到推荐卡片里';
 section.querySelector('.candidate-editorial p').textContent='不再让用人方从分数反推推荐原因。先判断能否推进，再看岗位相关的事实，把缺少依据的能力留作沟通问题。';
 section.querySelector('.judgment-reasoning')?.remove();
 section.querySelector('.candidate-figure-heading')?.remove();
 const desk=section.querySelector('.candidate-reading-desk');
 desk.innerHTML=`<div class="decision-product decision-product-original"><iframe src="product/candidate-showcase.html?v=2" title="xMatrix 原产品候选人推荐卡片" scrolling="no"></iframe></div><div class="decision-reading" aria-label="卡片的信息顺序">
 <button type="button" data-read="0" aria-pressed="true"><span class="decision-number">01</span><div><h3>先看沟通条件</h3><p>先看城市、薪资与到岗时间，再判断是否继续沟通。</p></div></button>
 <button type="button" data-read="1" aria-pressed="false"><span class="decision-number">02</span><div><h3>再看推荐依据</h3><p>用具体项目与承担的工作说明岗位相关性，分数只作参考。</p></div></button>
 <button type="button" data-read="2" aria-pressed="false"><span class="decision-number">03</span><div><h3>留下待确认问题</h3><p>缺少性能经验的依据，就留下沟通问题，不据此断言能力不足。</p></div></button>
 </div>`;
 const buttons=[...desk.querySelectorAll('[data-read]')];
 function select(i){desk.dataset.read=i;buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));desk.querySelector('iframe')?.contentWindow.postMessage({type:'candidate-card-focus',index:i},location.origin);}
 buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i));b.addEventListener('mouseenter',()=>select(i));b.addEventListener('focus',()=>select(i));});
 const frame=desk.querySelector('iframe');frame.addEventListener('load',()=>select(0));
 window.addEventListener('message',e=>{if(e.source===frame.contentWindow&&e.origin===location.origin&&e.data?.type==='candidate-region-selected'&&[0,1,2].includes(e.data.index))select(e.data.index);});select(0);
 const trade=section.querySelector('.candidate-tradeoffs');
 const disclosure=trade?.closest('details');if(disclosure)disclosure.replaceWith(trade);
 trade.innerHTML='<p class="candidate-closing">推荐卡只承载下一步判断所需的信息，完整依据保留在详情中。</p>';
 section.querySelector('.candidate-principle')?.remove();
 document.querySelector('#cognitive-reflection')?.remove();
})();


// Keep the original product card at its natural height, without scaling its text.
(()=>{
 const frame=document.querySelector('.decision-product-original iframe');if(!frame)return;
 window.addEventListener('message',e=>{if(e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.type!=='candidate-card-size')return;const h=Number(e.data.height);if(h>0&&h<2000)frame.style.height=h+'px';});
})();
