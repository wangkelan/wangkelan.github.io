(()=>{
const target=document.querySelector('#candidate-iteration .review-context');
if(!target)return;
const ring=`<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" pathLength="100"/><text x="22" y="27">5</text></svg>`;
const identity=`<div class="rc-person"><div><strong>陈知行</strong><span>AI 全栈工程师 · 7 年经验</span></div><b>93.1<small>非常匹配</small></b></div>`;
target.className='review-context review-comparison';
target.innerHTML=`<figure class="rc-figure" aria-label="标为可以考虑后：旧版立即移出，需要切换列表找回；新版原位保留5秒，可直接发起沟通。">
<figcaption class="rc-trigger"><span>同样是点击「可以考虑」</span><button type="button" class="rc-play" aria-label="暂停对比动画">暂停动画</button></figcaption>
<div class="rc-grid">
<div class="rc-side rc-before"><div class="rc-label">调整前</div><h3>人选移走，<br>操作中断。</h3>
<div class="rc-scene"><div class="rc-tabs"><span>新推荐</span><span class="rc-destination">可以考虑 <b>1</b></span></div>
<div class="rc-departed">${identity}<div class="rc-departure-note"><span class="rc-old-mark">✓ 可以考虑</span><span class="rc-old-result">已移入「可以考虑」</span></div></div>
<div class="rc-vacancy"><span class="rc-break"></span><strong>还想沟通？<br>先把人选找回来</strong></div>
</div><div class="rc-route"><span>切换列表</span><i>→</i><span>找回人选</span><i>→</i><span>发起沟通</span></div></div>
<div class="rc-side rc-after"><div class="rc-label">调整后</div><h3>人选留下，<br>接着沟通。</h3>
<div class="rc-scene"><div class="rc-tabs"><span>新推荐 <b>2</b></span><span>可以考虑</span></div>
<div class="rc-retained">${identity}<div class="rc-evidence"><img src="product/assets/flow-imgIconICheck.svg" alt="">开发企业知识助手，负责检索问答与权限校验</div><div class="rc-action"><div class="rc-timer">${ring}<span>秒后移入<br>可以考虑</span></div><span class="rc-cta"><span class="rc-cta-text">✓ 可以考虑</span><span class="rc-cta-arrow"></span></span></div></div>
</div><div class="rc-route"><strong>原位继续</strong><span>未操作，5 秒后自动移入</span></div></div>
</div></figure>`;
const figure=target.querySelector('.rc-figure'), play=target.querySelector('.rc-play');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let elapsed=reduced?2800:0,paused=reduced,visible=false,last=performance.now();
function render(){
 const t=elapsed%9000,phase=t<1200?'ready':t<6200?'holding':'moved';figure.dataset.phase=phase;
 target.querySelector('.rc-destination b').textContent=phase==='ready'?'0':'1';
 target.querySelector('.rc-after .rc-tabs b').textContent=phase==='moved'?'1':'2';
 const seconds=Math.max(0,Math.ceil((6200-t)/1000));
 target.querySelector('.rc-timer text').textContent=phase==='ready'?'5':String(seconds);
 target.querySelector('.rc-timer circle:nth-child(2)').style.strokeDasharray=`${phase==='ready'?100:Math.max(0,(6200-t)/50)} 100`;
 target.querySelector('.rc-cta-text').textContent=phase==='ready'?'✓ 可以考虑':'发起沟通';
 play.textContent=paused?'播放动画':'暂停动画';play.setAttribute('aria-label',play.textContent);
}
play.onclick=()=>{paused=!paused;if(!paused)elapsed=0;render()};
const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{threshold:.15});observer.observe(figure);
const timer=setInterval(()=>{const now=performance.now();if(visible&&!paused&&!document.hidden)elapsed+=now-last;last=now;render()},80);
window.addEventListener('pagehide',()=>{clearInterval(timer);observer.disconnect()},{once:true});render();
})();
