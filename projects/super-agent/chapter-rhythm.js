(()=>{
const q=s=>document.querySelector(s);
const titles=['谁在使用','我负责什么','如何落地'];
document.querySelectorAll('.overview-facts>div').forEach((card,i)=>{const title=card.querySelector('dt'),copy=card.querySelector('dd');title.textContent=titles[i];card.replaceChildren(title,copy);});
const premise=q('#design-premise');
if(premise){premise.classList.add('problem-opening');premise.querySelector('h2').innerHTML='为什么要从评估工具<br>转向招聘协作产品';premise.querySelectorAll('p').forEach((p,i)=>{if(i>0)p.remove();});premise.querySelector('p').textContent='业务转向猎头式服务后，评估候选人只是招聘的一步。旧产品能给出匹配结果，但用人方仍需自己查找判断依据，交付人员还要在微信群与系统之间协调、同步进展。';}
q('.reading-heading h2').textContent='旧版筛选体验：有评估结果，仍难做出判断';
const task=q('#experience');
const bridge=document.createElement('section');bridge.className='design-turn';bridge.setAttribute('aria-labelledby','design-turn-title');bridge.innerHTML='<div class="design-turn-inner"><div class="design-turn-copy"><h2 id="design-turn-title">用岗位任务组织招聘<br>让对话成为工作入口</h2><p>要把分散的工作组织起来，首先要确定需求、推荐和反馈放在哪里。我与团队以岗位任务保存持续产生的信息，同时保留自由对话，供用户讨论尚未明确的需求。</p></div><ol class="design-sequence"><li><strong>讨论需求，确认后发布任务</strong><p>先明确招什么人，再开始持续推荐</p></li><li><strong>查看推荐，判断是否进一步沟通</strong><p>先看推荐依据和待确认问题，再决定下一步</p></li><li><strong>确认操作，与团队跟进进展</strong><p>在岗位中保留讨论和结果，从简报查看待办</p></li></ol></div>';
task.before(bridge);
q('#complexity-reflection')?.remove();
const synthesis=document.createElement('section');
synthesis.className='problem-synthesis';
synthesis.setAttribute('aria-labelledby','problem-synthesis-title');
synthesis.innerHTML=`<h2 id="problem-synthesis-title">从这段工作流程中，确定三个设计问题</h2>
<dl>
 <div><dt><span class="problem-number">01</span>人选有分数，仍要反复查详情</dt><dd>需要把与岗位有关的推荐理由和待确认问题放在判断之前，完整评估继续保留。</dd></div>
 <div><dt><span class="problem-number">02</span>判断发生在群里，进展还要回系统更新</dt><dd>需要为同一岗位集中保留需求、推荐与反馈，让团队知道去哪里继续处理。</dd></div>
 <div><dt><span class="problem-number">03</span>沟通与安排仍然需要人来确认</dt><dd>需要明确 AI 的辅助范围和人的操作责任，不能把一句请求直接当成执行授权。</dd></div>
</dl><p class="problem-transition"><span>因此，这次改版需要同时调整信息结构、判断依据和操作流程。</span><span>接下来先解决工作归属：一项招聘应该如何开始，又在哪里持续推进。</span></p>`;
bridge.before(synthesis);

const chapters=[['#experience','.task-story-heading','01','先讨论需求，确认后创建招聘任务'],['#candidate-reading','.candidate-editorial','02','先看推荐理由，再查看完整评估'],['#action-design','.chapter-heading','03','AI 理解意图，用户确认后执行'],['#team-design','.team-heading','04','在岗位中协作，在简报中查看待办']];
chapters.forEach(([id,heading,n,title])=>{const host=q(id),head=host.querySelector(heading);if(!head)return;host.classList.add('design-chapter');const marker=document.createElement('div');marker.className='chapter-opening';marker.innerHTML='<span>'+n+'</span><h2>'+title+'</h2>';head.before(marker);const old=head.querySelector('h2');if(old){if(old.id)marker.querySelector('h2').id=old.id;old.remove();}head.classList.add('chapter-intro');});
q('.case-reading-index')?.remove();
const review=q('#candidate-iteration');
if(review){review.querySelector('h3')?.remove();review.classList.add('delivery-review');review.insertAdjacentHTML('afterbegin','<div class="chapter-opening"><h2>验收迭代：标记人选后，还要继续安排沟通</h2></div>');}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){bridge.classList.add('is-visible');io.disconnect();}}),{threshold:.15});io.observe(bridge);}
else bridge.classList.add('is-visible');
window.dispatchEvent(new Event('resize'));
})();

// Keep the task decision and its existing demonstration in one editorial chapter.
(()=>{
 const task=document.querySelector('#experience'),intro=document.querySelector('.design-turn');
 if(!task||!intro)return;
 task.classList.add('task-decision-chapter');
 task.querySelector('.chapter-opening')?.remove();
 intro.querySelector('.design-sequence')?.remove();
 intro.querySelector('h2').id='task-story-title';
 intro.setAttribute('aria-labelledby','task-story-title');
 intro.querySelector('h2').innerHTML='用岗位任务组织招聘，<br>让对话成为工作入口';
 intro.querySelector('.design-turn-copy>p').textContent='需求尚未明确时，先通过对话厘清需求；确认发布后，推荐、判断和反馈都保留在同一岗位中。';
 task.prepend(intro);
 const reasoning=task.querySelector('.structure-reasoning');
 reasoning.removeAttribute('aria-labelledby');
 reasoning.setAttribute('aria-label','两种组织方式的核心取舍');
 reasoning.innerHTML='<dl class="task-tradeoffs"><div><dt>只按对话组织</dt><dd>容易开始，但进展难归属</dd></div><div><dt>一开始创建岗位</dt><dd>归属清晰，但可能打断需求讨论</dd></div></dl>';
 const contribution=task.querySelector('.task-story-heading');
 const responsibility=[...document.querySelectorAll('.overview-facts>div')].find(el=>el.querySelector('dt')?.textContent==='我负责什么')?.querySelector('dd');
 if(contribution&&responsibility){
  const detail=document.createElement('span');detail.className='task-contribution-detail';
  detail.textContent='我与团队共同确定自由对话与招聘任务的分类，并以确认发布连接两者；我负责让用户清楚区分需求讨论与持续招聘任务。';
  responsibility.append(detail);
  contribution.remove();
 }

})();

// A reversible, scroll-led question separates diagnosis from the task decision.
(()=>{
 const problems=document.querySelector('.problem-synthesis');
 if(!problems)return;
 problems.querySelector('.problem-transition')?.remove();
 const turn=document.createElement('section');
 turn.className='design-question';turn.setAttribute('aria-labelledby','design-question-title');
 turn.innerHTML='<div class="design-question-copy"><p>因此，这次改版需要同时调整信息结构、判断依据和操作流程。</p><h2 id="design-question-title">一项招聘，应该如何开始，<br>又在哪里持续推进？</h2><img class="design-question-art" src="assets/recruitment-continuity.svg?v=2" alt="" aria-hidden="true" width="680" height="260"></div>';
 problems.after(turn);
 const copy=turn.firstElementChild,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let current=1,target=1,frame=0,last=0;
 const paint=()=>{copy.style.opacity=String(.25+.75*current);copy.style.transform=`translate3d(0,${(1-current)*30}px,0)`;};
 function tick(now){const dt=last?Math.min(now-last,50):16;last=now;current+=(target-current)*(1-Math.exp(-dt/110));if(Math.abs(target-current)<.001)current=target;paint();if(current!==target)frame=requestAnimationFrame(tick);else{frame=0;last=0;}}
 function read(){target=reduce.matches?1:Math.max(0,Math.min(1,(innerHeight-turn.getBoundingClientRect().top)/(innerHeight*.7)));if(!frame)frame=requestAnimationFrame(tick);}
 addEventListener('scroll',read,{passive:true});addEventListener('resize',read);reduce.addEventListener('change',read);
 current=reduce.matches?1:Math.max(0,Math.min(1,(innerHeight-turn.getBoundingClientRect().top)/(innerHeight*.7)));paint();
})();
