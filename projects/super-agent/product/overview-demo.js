(()=>{
const card=document.querySelector('.candidate-card'),accept=document.querySelector('[data-consider]'),stream=document.querySelector('.thread-stream'),scroll=document.querySelector('.thread-scroll');
const original=accept.innerHTML,reduced=matchMedia('(prefers-reduced-motion:reduce)');document.body.inert=true;
const story=document.createElement('div');story.className='story-conversation';story.innerHTML='<div class="story-user">我们需要一位有企业 AI 应用经验的全栈工程师。</div><div class="story-agent"><img src="assets/flow-imgAvatar.svg" alt=""><div><span>招聘助理</span><p>已整理好岗位要求，请确认后发布。</p></div></div><div class="story-job"><div class="story-job-meta"><span>岗位详情</span><span class="story-status">待发布</span></div><div class="story-job-title">AI 全栈工程师</div><p>成都 · 3–5 年经验 · 本科</p><div class="story-job-description">负责企业 AI 应用开发，具备前后端协作经验，能够将模型能力接入实际业务流程。</div><div class="story-job-footer"><span>岗位要求已整理</span><button>确认发布</button></div></div><div class="story-published"><img src="assets/flow-imgIconICheck.svg" alt=""><span>岗位已发布，后续推荐会在这里持续更新。</span></div>';
scroll.append(story);
const bookmark=document.createElement('span');bookmark.className='saved-indicator';bookmark.innerHTML='<img src="assets/savedBookmark.svg" alt="已加入可以考虑">';
let time=0,running=false,last=0,raf=0,beat=-1;const duration=10500;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3);
function pose(el,progress,y=16,scale=1){const v=ease(progress);el.style.opacity=String(v);el.style.transform='translate3d(0,'+((1-v)*y)+'px,0) scale('+(scale+(1-scale)*v)+')';}
function render(){
 const next=time<1800?0:time<3900?1:time<5400?2:time<8300?3:4;
 if(next!==beat){beat=next;document.body.dataset.story=beat;document.body.classList.toggle('demo-confirmed',beat===4);
 document.querySelector('.thread-composer textarea').placeholder=beat<2?'输入消息，继续讨论招聘需求…':'发送团队消息，@招聘助理 发起提问';
 document.querySelector('#newChat').classList.toggle('active',beat<2);
 document.querySelector('.thread-title').textContent=beat<2?'讨论研发团队的招聘计划':'AI 全栈工程师';
 story.querySelector('.story-status').textContent=beat<2?'待发布':'已发布';story.querySelector('button').textContent=beat<2?'确认发布':'已发布';
 if(beat===4){accept.innerHTML='发起沟通';if(!bookmark.isConnected)document.querySelector('.employment-state').after(bookmark);}else{accept.innerHTML=original;bookmark.remove();}
 parent.postMessage({type:'overview-demo-beat',beat},'*');}
 const t=reduced.matches?duration:time;
 pose(story.querySelector('.story-user'),t/600,22);
 pose(story.querySelector('.story-agent'),(t-700)/500,14);
 pose(story.querySelector('.story-job'),(t-1650)/650,28,.98);
 pose(story.querySelector('.story-published'),(t-3900)/350,8);
 const exit=ease((t-4800)/650);story.style.opacity=String(1-exit);story.style.transform='translate3d(0,'+(-exit*26)+'px,0) scale('+(1-exit*.025)+')';
 const arrival=ease((t-5200)/800);stream.style.opacity=String(arrival*(reduced.matches?1:1-ease((t-10000)/500)));stream.style.transform='translate3d(0,'+((1-arrival)*30)+'px,0) scale('+(.97+arrival*.03)+')';
 // The camera settles on the decision, while the product chrome remains steady.
 const focus=ease((t-6300)/700),settle=ease((t-9200)/700);card.style.transform='scale('+(1+.022*focus*(1-settle))+')';card.style.transformOrigin='60% 80%';
 document.body.classList.toggle('demo-evidence',t>=6200&&t<7350);document.body.classList.toggle('demo-question',t>=7350&&t<8200);
 const press=clamp((t-8100)/180);accept.style.transform=t>8100&&t<8450?'scale('+(1-.035*Math.sin(press*Math.PI))+')':'none';
 story.querySelector('button').style.boxShadow=t>3450&&t<4100?'0 0 0 5px rgba(124,139,98,.13)':'none';
}
function tick(now){if(!running)return;time=(time+Math.min(60,now-last))%duration;last=now;render();raf=requestAnimationFrame(tick);}
function pause(){running=false;cancelAnimationFrame(raf);parent.postMessage({type:'overview-demo-state',playing:false,ended:time>=duration},'*');}
function play(){if(running)return;if(time>=duration)time=0;running=true;last=performance.now();raf=requestAnimationFrame(tick);parent.postMessage({type:'overview-demo-state',playing:true},'*');}
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='overview-demo-command')return;const command=e.data.command;if(command==='pause')pause();if(command==='play')play();if(command==='replay'){pause();time=0;render();play();}});
reduced.addEventListener('change',()=>{if(reduced.matches){pause();time=duration;render();}});
if(reduced.matches)time=duration;render();parent.postMessage({type:'overview-demo-ready'},'*');
})();