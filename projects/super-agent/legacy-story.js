(()=>{
const study=document.querySelector('.reading-study');
if(!study)return;
const work=study.querySelector('.reading-workbench');
const track=document.createElement('div');track.className='legacy-scroll-track';
const layout=document.createElement('div');layout.className='legacy-story-layout legacy-pinned';
work.before(track);
const stage=document.createElement('div');stage.className='legacy-sticky-stage';
const heading=study.querySelector('.reading-heading');
track.append(stage);if(heading)stage.append(heading);stage.append(layout);
const notes=document.createElement('div');notes.className='legacy-story-notes';
const copy=[
 ['先看分数，仍难区分人选','匹配指数汇总了评估结果。但除明显低分外，用人方仍需逐个打开详情，才能决定是否进一步沟通。'],
 ['打开评估，继续寻找依据','必备要求、加分能力与额外优势提供了更多信息。用户仍需逐项阅读，把评分维度转化为自己的用人判断。'],
 ['再向 AI 追问，上下文却被切开','Ask AI 可以继续分析候选人，但判断仍分散在列表、评估与问答之间。后续设计因此先呈现推荐理由与待确认问题，再让用户按需核对依据。']
];
notes.innerHTML=copy.map((c,i)=>`<article class="legacy-story-note"><h3><button type="button" aria-expanded="false" aria-controls="legacy-copy-${i}" data-scene="${i}">${c[0]}</button></h3><div class="legacy-note-body" id="legacy-copy-${i}"><div><p>${c[1]}</p></div></div></article>`).join('');
layout.append(notes,work);study.querySelector('.reading-analysis').hidden=true;
const layers=[...work.querySelectorAll('.evidence-layer')];
const articles=[...notes.children],buttons=[...notes.querySelectorAll('button')];

const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const desktop=matchMedia('(min-width:1051px) and (min-height:740px)');
if(heading)track.before(heading);
const canvas=work.querySelector('.reading-canvas');
const scenes=layers.map((layer,i)=>{const scene=document.createElement('div');scene.className='legacy-scene';scene.dataset.scene=i;canvas.append(scene);scene.append(layer);return scene;});
// The final scene retains the same candidate's report behind the actual Ask AI drawer.
const context=layers[1].cloneNode(true);context.className='legacy-context';context.inert=true;context.setAttribute('aria-hidden','true');context.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));scenes[2].prepend(context);
let current=-1,progress=0,desired=0,frame=0,previous=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function animateInside(n){
 scenes[n].getAnimations({subtree:true}).forEach(a=>a.cancel());
 if(reduced.matches||desktop.matches)return;
 const targets=n===0?[scenes[0].querySelector('.person-featured')]:n===1?[...scenes[1].querySelectorAll('.candidate-metric-group')]:[layers[2],layers[2].querySelector('.ai-prompts')];
 targets.filter(Boolean).forEach((el,i)=>el.animate(n===0?[{backgroundColor:'#f9f8f4'},{backgroundColor:'#edf0e6'}]:[{opacity:0,transform:n===2&&i===0?'translateX(90px)':'translateY(12px)'},{opacity:1,transform:'none'}],{duration:n===2?600:550,delay:180+i*110,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));
}
function activate(n){if(n===current)return;current=n;work.dataset.step=n;layout.dataset.step=n;
 articles.forEach((a,i)=>{a.classList.toggle('is-current',i===n);buttons[i].setAttribute('aria-expanded',String(i===n));a.querySelector('.legacy-note-body').setAttribute('aria-hidden',String(i!==n));buttons[i].setAttribute('aria-pressed',String(i===n));});
 scenes.forEach((s,i)=>{s.inert=i!==n;s.setAttribute('aria-hidden',String(i!==n));layers[i].inert=i!==n;layers[i].setAttribute('aria-hidden',String(i!==n));});
 work.querySelector('.reading-position').textContent=['候选人列表','候选人评估','Ask AI'][n];animateInside(n);
}
function paint(){
 const stacked=desktop.matches&&!reduced.matches;
 const active=clamp(Math.floor(progress+.4),0,2);
 scenes.forEach((scene,i)=>{
  if(stacked){
   const exit=clamp((progress-i-.25)/.75,0,1);
   const depth=clamp(i-progress,0,2);
   scene.style.transform=`translate3d(${exit*112}%,${-depth*12-exit*22}px,0) rotate(${exit*7}deg) scale(${1-depth*.035})`;
   scene.style.opacity=String(1-clamp((exit-.86)/.14,0,1));
   scene.style.zIndex=String(3-i);
   scene.style.visibility=exit<1?'visible':'hidden';
  }else{
   const distance=Math.abs(progress-i);
   scene.style.transform=`translate3d(0,${Math.min(distance,1)*14}px,0)`;
   scene.style.opacity=String(clamp(1-distance*1.5,0,1));
   scene.style.zIndex=String(i===active?3:1);
   scene.style.visibility=distance<.8?'visible':'hidden';
  }
 });activate(active);
}
function tick(now){const dt=previous?Math.min(now-previous,40):16;previous=now;progress+=(desired-progress)*(1-Math.exp(-dt/85));if(Math.abs(desired-progress)<.001)progress=desired;paint();if(progress!==desired)frame=requestAnimationFrame(tick);else{frame=0;previous=0;}}
function schedule(){if(!frame)frame=requestAnimationFrame(tick);}
// A native sticky track: wheel/touchpad scrolling turns the deck, in either direction.
function readScroll(){
 if(!desktop.matches||reduced.matches)return;
 const top=parseFloat(getComputedStyle(stage).top)||32;
 const distance=Math.max(1,track.offsetHeight-stage.offsetHeight);
 desired=clamp((top-track.getBoundingClientRect().top)/distance*2.35,0,2);
 schedule();
}
function go(n){
 if(desktop.matches&&!reduced.matches){
  const top=parseFloat(getComputedStyle(stage).top)||32;
  const start=scrollY+track.getBoundingClientRect().top-top;
  scrollTo({top:start+(track.offsetHeight-stage.offsetHeight)*n/2.35,behavior:'smooth'});
 }else{desired=n;if(reduced.matches){progress=n;paint();}else schedule();}
}

// Reading and explicit controls drive the study; no timed scene changes.
buttons.forEach((b,i)=>{b.dataset.number=String(i+1).padStart(2,'0');b.onclick=()=>go(i);});
function measureNotes(){const height=Math.ceil(Math.max(...articles.map(a=>a.querySelector('.legacy-note-body p').getBoundingClientRect().height)))+16;
 const headings=articles.reduce((sum,a)=>sum+a.querySelector('h3').getBoundingClientRect().height,0);
 notes.style.setProperty('--legacy-copy-height',height+'px');notes.style.setProperty('--legacy-nav-height',Math.ceil(headings+height+56)+'px');}
new ResizeObserver(measureNotes).observe(notes);requestAnimationFrame(measureNotes);
work.querySelector('.read-open').onclick=()=>go(1);work.querySelector('.read-ask').onclick=()=>go(2);
work.querySelector('.read-close').onclick=()=>go(1);work.querySelector('.read-back').onclick=()=>go(0);work.querySelector('.read-return').onclick=()=>go(0);
work.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();go(current===2?1:0);}},true);
addEventListener('scroll',readScroll,{passive:true});addEventListener('resize',readScroll);
function refreshMode(){desired=progress=Math.max(0,current);paint();readScroll();}
reduced.addEventListener('change',refreshMode);desktop.addEventListener('change',refreshMode);
const input=work.querySelector('.legacy-ai textarea'),answer=work.querySelector('.ai-answer');
work.querySelectorAll('.ai-prompts button').forEach(b=>b.onclick=()=>{input.value=b.textContent.trim();input.focus({preventScroll:true});});
work.querySelector('.legacy-ai-composer').onsubmit=e=>{e.preventDefault();answer.hidden=true;};
paint();requestAnimationFrame(readScroll);
})();


