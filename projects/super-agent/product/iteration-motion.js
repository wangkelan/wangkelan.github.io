(() => {
const card=document.querySelector('.candidate-card');
document.body.className='motion-scene';
const scene=document.createElement('div');scene.className='motion-window';
scene.innerHTML='<div class="motion-bar"><span><i></i><i></i><i></i></span><span>xMatrix · 工作空间</span></div><div class="motion-top">AI 全栈工程师 <span>新推荐</span></div>';
card.before(scene);scene.append(card);
card.inert=true;
const primary=card.querySelector('.action-primary'),decline=card.querySelector('.action-outline');
primary.innerHTML='<span class="motion-label-before">✓ 可以考虑</span><span class="motion-label-after">发起沟通</span>';
const mark=document.createElement('span');mark.className='motion-saved';mark.textContent='已加入可以考虑';card.querySelector('.employment-state').after(mark);
const counter=document.createElement('span');counter.className='motion-count';counter.innerHTML='<span>5 秒内可直接发起沟通</span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle class="motion-ring" cx="12" cy="12" r="9" pathLength="100"/></svg>';primary.before(counter);
const panel=document.createElement('div');panel.className='motion-schedule';panel.inert=true;panel.innerHTML='<div class="motion-sheet-head"><strong>发起沟通</strong><span>陈知行 · AI 全栈工程师</span></div><div class="motion-form"><span>备选开始时间</span><div class="motion-field">选择日期 <span>选择时间</span></div><div class="motion-fields"><div><span>预计时长</span><div class="motion-field">45 分钟</div></div><div><span>沟通方式</span><div class="motion-field">线上会议</div></div></div><div class="motion-sheet-foot"><span>取消</span><span class="motion-submit">发起沟通</span></div></div>';
scene.append(panel);
const cursor=document.createElement('div');cursor.className='motion-pointer';cursor.setAttribute('aria-hidden','true');cursor.innerHTML='<svg viewBox="0 0 28 32"><path d="M3 2v25l7-7 5 10 5-3-5-9h10Z" fill="#30382a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';scene.append(cursor);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let elapsed=0,last=0,running=false,raf=0,phase=-1;
const send=(data)=>parent.postMessage(data,location.origin);
function measure(){send({type:'iteration-card-height',height:Math.ceil(scene.getBoundingClientRect().height)+4});}
new ResizeObserver(measure).observe(scene);
function update(t){
 const state=t<1600?0:t<6100?1:2;
 if(state!==phase){phase=state;scene.dataset.phase=String(state);send({type:'iteration-motion-status',text:['自动演示 · 标记为「可以考虑」。','卡片原位保留 5 秒，操作入口就在原处。','直接打开沟通安排，无需切换分类再找人。'][state],done:state===2});}
 const remaining=Math.max(0,5000-(Math.min(t,6100)-1600));counter.firstChild.textContent=Math.ceil(remaining/1000)+' 秒后移入可以考虑';counter.querySelector('.motion-ring').style.strokeDashoffset=100-remaining/50;
 const b=primary.getBoundingClientRect(),s=scene.getBoundingClientRect();
 const targetX=b.left-s.left+b.width*.78,targetY=b.top-s.top+b.height*.7;
 const k=Math.min(1,Math.max(0,(t-400)/900)),ease=1-Math.pow(1-k,3);
 cursor.style.transform=`translate(${targetX+65*(1-ease)}px,${targetY+65*(1-ease)}px) scale(${(t>1450&&t<1650)||(t>5950&&t<6150)?.86:1})`;
 cursor.style.opacity=t<350||t>6400?'0':'1';
 primary.classList.toggle('motion-press',(t>1450&&t<1650)||(t>5950&&t<6150));
 if(state===2){panel.style.transformOrigin=`${targetX-panel.offsetLeft}px ${targetY-panel.offsetTop}px`;}
}
function tick(now){if(!running)return;if(last)elapsed+=Math.min(now-last,100);last=now;update(elapsed);if(elapsed>=7600){running=false;last=0;return;}raf=requestAnimationFrame(tick);}
function play(){if(reduced.matches){poster();return;}if(running||elapsed>=7600)return;running=true;last=0;raf=requestAnimationFrame(tick);}
function pause(){running=false;last=0;cancelAnimationFrame(raf);}
function poster(){pause();elapsed=6100;update(elapsed);cursor.style.opacity=0;counter.firstChild.textContent='标记后原位保留 5 秒';}
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='iteration-motion')return;const a=e.data.action;if(a==='pause')pause();if(a==='play')play();if(a==='replay'){pause();elapsed=0;phase=-1;update(0);play();}});
reduced.addEventListener('change',()=>{if(reduced.matches)poster()});
window.addEventListener('pagehide',pause);
update(0);if(reduced.matches)poster();measure();send({type:'iteration-motion-ready'});
})();

