(()=>{
const host=document.querySelector('#candidate-iteration');if(!host)return;
host.className='iteration-editorial';
const icons={new:'New',consider:'Save',schedule:'Communication',archive:'Archive'};
const tabs=(selected)=>`<div class="ie-roster-tabs">${Object.entries({new:'新推荐',consider:'可以考虑',schedule:'沟通安排',archive:'已归档'}).map(([key,label])=>`<span class="${key===selected?'selected':''}"><img src="product/assets/flow-imgIconIRoster${icons[key]}.svg" alt="">${label}</span>`).join('')}</div>`;
const frame=(mode,cls='')=>`<iframe class="ie-native ${cls}" src="product/iteration-card.html?${mode}" title="候选人卡片${mode.includes('after')?'：标记后保留操作区':''}" scrolling="no" tabindex="-1"></iframe>`;
host.innerHTML=`
<section class="ie-act ie-problem" id="ie-opening" aria-labelledby="ie-title">
<div class="ie-intro"><span class="ie-kicker">验收迭代</span><h2 id="ie-title">标记人选后，<br>还要继续安排沟通</h2><p>客户反馈中，有人判断后就想约面试。原方案点击「可以考虑」后，卡片立即移出「新推荐」；对新用户或不熟悉产品的人来说，人选像是突然消失了，下一步也无从继续。</p></div>
<figure class="ie-disappear" id="ie-comparison" aria-label="旧版标记后卡片立即移出，当前列表失去操作对象">
<div class="ie-before-fragment">${frame('state=before&compact=1')}<span class="ie-click-dot" aria-hidden="true"></span></div>
<div class="ie-vacancy"><div class="ie-list-chrome" aria-hidden="true"><span><i></i><i></i><i></i></span><span>AI 全栈工程师</span><img src="product/assets/imgIconRefresh.svg" alt=""></div><div class="ie-list-body"><div class="ie-roster-title">候选人</div>${tabs('new')}<div class="ie-empty-slot"><span>陈知行已移出当前列表</span><div class="ie-gap-line" aria-hidden="true"></div></div></div></div>
<figcaption><span>人选消失，下一步操作也随之消失。</span><button type="button" class="ie-replay" aria-label="重播旧版卡片移出效果"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg>重播</button></figcaption></figure>
</section>
<section class="ie-act ie-change" id="ie-change" aria-labelledby="ie-change-title">
<div class="ie-change-heading"><div><span class="ie-kicker">交互改变</span><h2 id="ie-change-title">让下一步，<br>留在刚刚判断的地方。</h2></div><p>标记后保留 5 秒，<br>直接在卡片上发起沟通。</p></div>
<div class="ie-hero-stage"><div class="ie-hero-card">${frame('hero=1&live=1','ie-hero-frame')}</div></div>
<div class="ie-experience"><button type="button" data-experience>重新体验 </button><span data-experience-hint>点击「可以考虑」，体验 5 秒操作窗口。</span></div>
</section>
<section class="ie-act ie-rhythms" id="ie-rhythms" aria-labelledby="ie-rhythms-title">
<div class="ie-rhythm-heading"><h2 id="ie-rhythms-title">两种操作习惯，<br>都能顺着做下去。</h2><p class="ie-feedback-context">客户反馈呈现出两种工作方法：判断一位、推进一位；或先分完类，再比较和邀约。</p></div>
<div class="ie-rhythm-row"><div class="ie-rhythm-copy"><h3>判断一位，就推进一位</h3><p>觉得这位候选人可以考虑，就想接着约面试。标记后，卡片原位保留 5 秒，并提供「发起沟通」，无需先理解分类、再去找人。</p></div><figure class="ie-rhythm-product"><iframe src="product/iteration-immediate-scene.html" title="新推荐中原位保留已标记人选，直接发起沟通，示例" scrolling="no" tabindex="-1"></iframe></figure></div>
<div class="ie-rhythm-row ie-batch"><div class="ie-rhythm-copy"><h3>先分完类，再比较、邀约</h3><p>先在「新推荐」里完成筛选：合适的标为「可以考虑」，不合适的归档。标记后未继续操作，5 秒后自动归类；随后进入「可以考虑」，比较人选，再决定约谁面试。</p></div><figure class="ie-rhythm-product ie-rhythm-product-batch"><iframe src="product/iteration-consider-scene.html" title="可以考虑：已保留的示例候选人和发起沟通入口" scrolling="no" tabindex="-1"></iframe></figure></div>
</section>`;
const hero=host.querySelector('.ie-hero-frame'),start=host.querySelector('[data-experience]');
hero.src='product/iteration-motion.html?v=1';hero.tabIndex=-1;hero.title='自动演示：标记后保留卡片，并在原位发起沟通';
start.textContent='重播演示';
const hint=host.querySelector('[data-experience-hint]');hint.textContent='自动演示 · 标记、保留，再原位发起沟通。';
const pause=document.createElement('button');pause.type='button';pause.textContent='暂停';pause.setAttribute('aria-label','暂停自动演示');start.after(pause);
let visible=false,manualPause=false;
const command=(action)=>hero.contentWindow?.postMessage({type:'iteration-motion',action},location.origin);
start.addEventListener('click',()=>{manualPause=false;pause.textContent='暂停';command('replay')});
pause.addEventListener('click',()=>{manualPause=!manualPause;pause.textContent=manualPause?'继续播放':'暂停';pause.setAttribute('aria-label',pause.textContent);command(manualPause?'pause':'play')});
window.addEventListener('message',event=>{
 if(event.origin!==location.origin)return;
 if(event.data?.type==='iteration-scene-height'){const target=[...host.querySelectorAll('.ie-rhythm-product iframe')].find(f=>f.contentWindow===event.source);const h=Number(event.data.height);if(target&&Number.isFinite(h)&&h>=120&&h<=1400)target.style.height=h+'px';return;}
 if(event.source!==hero.contentWindow)return;
 if(event.data?.type==='iteration-card-height'){const h=Number(event.data.height);if(Number.isFinite(h)&&h>=120&&h<=900)hero.style.height=h+'px';}
 if(event.data?.type==='iteration-motion-ready'&&visible&&!manualPause)command('play');
 if(event.data?.type==='iteration-motion-status'){hint.textContent=event.data.text;pause.hidden=event.data.done;}
});
start.addEventListener('click',()=>{pause.hidden=false});
const playerObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;command(visible&&!manualPause?'play':'pause')},{threshold:.35});playerObserver.observe(hero);
document.addEventListener('visibilitychange',()=>command(document.hidden?'pause':visible&&!manualPause?'play':'pause'));
window.addEventListener('pagehide',()=>playerObserver.disconnect(),{once:true});
const comparison=host.querySelector('.ie-disappear');
let replayTimer;
host.querySelector('.ie-replay').addEventListener('click',()=>{
 clearTimeout(replayTimer);
 comparison.classList.remove('ie-seen');
 comparison.classList.add('ie-scroll-ready');
 replayTimer=setTimeout(()=>comparison.classList.add('ie-seen'),350);
});
window.addEventListener('pagehide',()=>clearTimeout(replayTimer),{once:true});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
if(!motion.matches && 'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ie-seen');observer.unobserve(e.target)}}),{threshold:.25});
 host.querySelectorAll('.ie-disappear,.ie-hero-stage').forEach(e=>{e.classList.add('ie-scroll-ready');observer.observe(e)});
 window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
}
})();

