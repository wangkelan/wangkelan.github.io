/* Authored evidence figures: existing product components, scoped to two studies. */
(()=>{
const task=document.querySelector('#experience');
if(!task)return;
const old=task.querySelector('.task-story-layout');
const product=old.querySelector('.task-demo').cloneNode(true);
const jd=product.querySelector('.task-demo-jd');
const figure=document.createElement('div');figure.className='structure-figure agent-product-figure';figure.id='demand-to-hiring';figure.dataset.step='0';
figure.innerHTML=`<div class="structure-footer"><div class="structure-progress" aria-label="演示步骤"><button type="button" data-step="0">讨论需求</button><button type="button" data-step="1">核对岗位</button><button type="button" data-step="2">确认发布</button><button type="button" data-step="3">持续推荐</button></div><p class="structure-caption" aria-live="polite"></p></div>`;
const landscape=document.createElement('div');landscape.className='agent-landscape-stage';landscape.append(product);figure.prepend(landscape);old.replaceWith(figure);
const takeaway=document.createElement('div');takeaway.className='structure-takeaway';takeaway.innerHTML='<p><strong>保留探索的自由</strong>尚未明确的需求留在对话里，不让一次讨论自动变成招聘任务</p><p><strong>建立工作的归属</strong>发布后以岗位承接推荐与协作，让用户知道下一次回来在哪里继续</p>';figure.after(takeaway);
const captions=['需求尚未明确时，保留开放讨论','将讨论整理成可核对的岗位要求','确认发布，建立后续工作的归属','新的推荐回到同一个岗位，继续处理'];
let step=0,timer=0,inView=false,pointerFrame=0;
const pointer=document.createElement('div');pointer.className='agent-demo-pointer';pointer.setAttribute('aria-hidden','true');
pointer.innerHTML='<svg viewBox="0 0 28 32"><path d="M3 2v23l6-6 5 11 5-2-5-10h9Z" fill="#7c8b62" stroke="white" stroke-width="2" stroke-linejoin="round"/></svg><span>用户 · 演示</span><i></i>';
product.append(pointer);
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const reduced=motionPreference.matches;
function set(n){
 step=n;figure.dataset.step=n;product.dataset.phase=n<2?'0':n===2?'1':'2';
 figure.querySelector('.structure-caption').textContent=captions[n];
 figure.querySelectorAll('[data-step]').forEach(b=>b.setAttribute('aria-current',String(+b.dataset.step===n)));
 const btn=jd.querySelector('button');btn.textContent=n>=2?'已发布':'确认发布';btn.disabled=n>=2;
 jd.querySelector('.task-demo-jd-status').textContent=n>=2?'已发布':'待发布';
 jd.hidden=n===0||n===3;
 const result=product.querySelector('.task-demo-result');result.hidden=n!==3;result.setAttribute('aria-hidden',String(n!==3));
 product.querySelector('.task-demo-title').textContent=n<2?'讨论研发团队的招聘计划':'AI 全栈工程师';
 product.querySelector('.task-demo-response').textContent=n===0?'先讨论需求，确认后再创建招聘任务。':n===1?'已整理好岗位要求，请确认后发布。':'岗位已发布，后续推荐会在这里持续更新。';
 product.querySelector('.task-demo-composer span').textContent=n<2?'输入消息，继续讨论招聘需求…':'发送团队消息，@招聘助理 发起提问';
}
function stop(){clearTimeout(timer);timer=0;cancelAnimationFrame(pointerFrame);pointerFrame=0;pointer.classList.remove('is-visible','is-clicking');}
function advance(n){
 const target=n===2?jd.querySelector('button'):n===3?product.querySelector('.task-demo-job'):null;
 if(!target||motionPreference.matches||!target.getClientRects().length){set(n);schedule();return;}
 const thread=product.querySelector('.task-demo-thread');
 if(thread.contains(target)){const r=target.getBoundingClientRect(),t=thread.getBoundingClientRect();if(r.bottom>t.bottom)thread.scrollTop+=r.bottom-t.bottom+18;}
 let start=null;
 function frame(now){
  if(start===null)start=now;
  const elapsed=now-start,a=product.getBoundingClientRect(),b=target.getBoundingClientRect();
  const progress=Math.min(1,elapsed/750),ease=progress*progress*(3-2*progress);
  const x=b.left-a.left+b.width*.55+62*(1-ease),y=b.top-a.top+b.height*.55+36*(1-ease);
  pointer.style.transform=`translate(${x}px,${y}px)`;
  pointer.classList.toggle('label-left',x>a.width-135);
  pointer.classList.add('is-visible');pointer.classList.toggle('is-clicking',elapsed>=750);
  if(elapsed>=950){set(n);pointer.classList.remove('is-visible','is-clicking');pointerFrame=0;schedule();return;}
  pointerFrame=requestAnimationFrame(frame);
 }
 pointerFrame=requestAnimationFrame(frame);
}
function schedule(){stop();if(!inView||document.hidden||motionPreference.matches)return;timer=setTimeout(()=>advance((step+1)%4),step===1?3000:step===3?4000:2600);}
figure.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{stop();set(+b.dataset.step);schedule()});
jd.querySelector('button').onclick=()=>{stop();set(2);schedule()};
set(reduced?3:0);
new IntersectionObserver(entries=>entries.forEach(e=>{inView=e.isIntersecting;schedule()}),{threshold:.3}).observe(figure);
document.addEventListener('visibilitychange',schedule);
motionPreference.addEventListener('change',()=>{if(motionPreference.matches)set(3);schedule()});

const candidate=document.querySelector('#candidate-reading');
candidate.classList.add('authored-candidate');
const desk=candidate.querySelector('.candidate-reading-desk');
desk.insertAdjacentHTML('beforebegin','<div class="candidate-figure-heading"><span>一张推荐卡片，三层判断信息</span><span>示例内容</span></div>');
const panel=candidate.querySelector('.candidate-evidence');
const details=[
['推荐事实','先看到与岗位有关的经历','企业知识助手开发经验','负责检索问答与权限校验','把经历与岗位要求对应起来，让用人方先理解“为什么推荐”，再决定是否深入核对。'],
['实际工作','让技术栈对应承担的工作','React 与 Python 全栈交付','业务页面、API 与任务处理','技术名词本身不能说明能力。卡片把使用的技术与实际承担的工作放在一起。'],
['交付依据','将交付能力落到具体事实','接口测试与持续集成经验','从开发延伸到测试和交付','推荐理由需要可以回到经历中核对，完整项目背景仍保留在详情里。'],
['待确认问题','把未知保留下来','大规模服务性能经验待确认','沟通时核实规模、职责与性能问题','现有信息不足时，明确留下下一步要问的问题，不把推测写成肯定的能力结论。']];
function select(i){const d=details[i];desk.dataset.focus=i;candidate.querySelectorAll('[data-evidence]').forEach((b,n)=>b.setAttribute('aria-expanded',String(i===n)));panel.classList.add('is-open');panel.innerHTML=`<div class="candidate-evidence-inner"><span class="candidate-evidence-kicker">${d[0]}</span><h3>${d[1]}</h3><div class="evidence-enlargement"><strong>${d[2]}</strong><p>${d[3]}</p></div><p>${d[4]}</p><div class="candidate-evidence-foot">${i===3?'保留不确定性，为下一次沟通留下问题':'完整经历保留在详情中，支持继续核对'}</div></div>`;if(!reduced)panel.querySelector('.candidate-evidence-inner').animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:350,easing:'cubic-bezier(.2,.7,.2,1)'});}
candidate.querySelectorAll('[data-evidence]').forEach((b,i)=>{const copy=b.cloneNode(true);b.replaceWith(copy);copy.onclick=()=>select(i);copy.setAttribute('aria-controls','candidate-focus-panel')});panel.id='candidate-focus-panel';select(0);
candidate.querySelector('.candidate-paper-footer>span').textContent='选择推荐要点，查看设计思考';
})();


