(()=>{
let reportedHeight=0,resizeQueued=false;
function reportHeight(){
 if(resizeQueued)return;resizeQueued=true;
 requestAnimationFrame(()=>{resizeQueued=false;const height=Math.ceil(Math.max(document.body.getBoundingClientRect().height,document.querySelector('dialog[open]')?600:0))+2;
 if(height!==reportedHeight){reportedHeight=height;parent.postMessage({type:'iteration-card-height',height},location.origin);}});
}
new ResizeObserver(reportHeight).observe(document.body);
new MutationObserver(reportHeight).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','class']});
window.addEventListener('load',reportHeight);document.fonts?.ready.then(reportHeight);
const params=new URLSearchParams(location.search),live=params.has('live');
if(params.has('hero'))document.body.classList.add('hero');if(params.has('compact'))document.body.classList.add('compact');if(live)document.body.classList.add('live');
const card=document.querySelector('.candidate-card'),actions=card.querySelector('.candidate-actions'),primary=actions.querySelector('.action-primary'),decline=actions.querySelector('.action-outline');
let state='new',active='new',timer=null,until=0;
const bookmark=()=>{if(!card.querySelector('.saved-indicator'))card.querySelector('.employment-state').insertAdjacentHTML('afterend','<span class="saved-indicator"><img src="assets/savedBookmark.svg" alt="已加入可以考虑"></span>')};
const count=document.createElement('span');count.className='candidate-move-countdown';count.hidden=true;primary.before(count);
count.innerHTML='<span></span><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><circle class="move-ring" cx="10" cy="10" r="8" pathLength="100"/></svg>';
function countdown(ms){const text=Math.ceil(ms/1000)+'秒后移入可以考虑';if(count.firstChild.textContent!==text)count.firstChild.textContent=text;count.querySelector('.move-ring').style.strokeDashoffset=100-ms/50;}
function retained(){bookmark();decline.hidden=true;primary.textContent='发起沟通';count.hidden=false;countdown(5000);}
if(!live){if(params.get('state')==='after')retained();document.querySelectorAll('button').forEach(b=>{b.tabIndex=-1;b.setAttribute('aria-disabled','true')});return;}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const nav=document.createElement('nav');nav.className='demo-tabs';nav.setAttribute('aria-label','候选人分类');
nav.innerHTML=Object.entries({new:'新推荐',consider:'可以考虑',schedule:'沟通安排'}).map(([key,label])=>`<button data-tab="${key}" aria-pressed="${key==='new'}">${label}<span class="demo-tab-count">0</span></button>`).join('');
card.before(nav);
const list=document.createElement('div');list.className='demo-candidate-list';list.setAttribute('aria-label','示例候选人列表');card.before(list);
const template=card.cloneNode(true);card.remove();
const people=[
 {name:'陈知行',meta:'男 · 29 岁 · 7 年经验 · 本科',company:'示例云科技 · AI 全栈工程师',score:'93.1',points:['开发企业知识助手，负责检索问答与权限校验','使用 React 与 Python 完成业务界面、API 和任务处理','大规模服务性能经验需确认']},
 {name:'林亦然',meta:'女 · 28 岁 · 5 年经验 · 硕士',company:'示例智研 · AI 应用工程师',score:'90.6',points:['搭建文档检索与问答服务，支持业务知识查询','参与模型评测与反馈分析，持续调整回答质量','复杂前端交互经验需确认']},
 {name:'周景明',meta:'男 · 31 岁 · 8 年经验 · 本科',company:'示例数科 · 全栈工程师',score:'88.4',points:['负责企业内部工具的前后端开发与上线','使用 Python 构建数据处理与任务调度服务','生成式 AI 项目深度需进一步沟通']}
];
const records=[];
const empty=document.createElement('div');empty.className='demo-empty';empty.hidden=true;empty.textContent='当前分类暂无人选';list.after(empty);
const status=document.createElement('div');status.className='demo-success';status.setAttribute('role','status');list.after(status);
function category(r){return r.state==='scheduled'?'schedule':r.state==='moved'?'consider':'new';}
function animate(el,frames,options){if(reduced.matches)return Promise.resolve();const a=el.animate(frames,options);return a.finished.catch(()=>{});}
function updateCounts(){nav.querySelectorAll('button').forEach(b=>{b.querySelector('.demo-tab-count').textContent=records.filter(r=>category(r)===b.dataset.tab).length;b.setAttribute('aria-pressed',String(b.dataset.tab===active));});}
function render(){status.textContent=active==='schedule'&&records.some(r=>r.state==='scheduled')?'演示已提交，未发送任何通知。':'';updateCounts();records.forEach(r=>{r.slot.hidden=category(r)!==active&&!r.moving;});empty.hidden=records.some(r=>!r.slot.hidden);empty.textContent=active==='new'?'本轮示例已筛选完，可在「可以考虑」中继续安排沟通。':'当前分类暂无人选';}
function increment(){const tab=nav.querySelector('[data-tab="consider"]');if(reduced.matches)return;const plus=document.createElement('span');plus.className='demo-tab-increment';plus.textContent='+1';plus.setAttribute('aria-hidden','true');tab.append(plus);animate(plus,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)',offset:.25},{opacity:1,transform:'translateY(-3px)',offset:.65},{opacity:0,transform:'translateY(-10px)'}],{duration:850,easing:'ease-out'}).then(()=>plus.remove());}
function clearMotion(r){if(r.fragments){r.fragments.getAnimations({subtree:true}).forEach(a=>a.cancel());r.fragments.remove();r.fragments=null;}r.card.style.visibility='';r.version++;r.moving=false;r.slot.getAnimations().forEach(a=>a.cancel());r.card.getAnimations().forEach(a=>a.cancel());r.slot.style.cssText='';r.card.style.pointerEvents='';}

// Break up the actual card surface, so text, rules and the action share the same dissolve.
function dissolve(r){
 if(reduced.matches)return Promise.resolve();
 const {width,height}=r.card.getBoundingClientRect();
 const layer=document.createElement('div');layer.className='demo-dissolve';layer.setAttribute('aria-hidden','true');layer.inert=true;
 layer.style.width=width+'px';layer.style.height=height+'px';r.slot.append(layer);r.fragments=layer;
 const columns=width<480?6:9,rows=6,tasks=[];
 for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
  const left=x*width/columns,top=y*height/rows,w=width/columns,h=height/rows;
  const shard=document.createElement('div');shard.className='demo-shard';shard.style.cssText=`left:${left}px;top:${top}px;width:${w+.35}px;height:${h+.35}px`;
  const copy=r.card.cloneNode(true);copy.removeAttribute('aria-label');copy.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  copy.style.cssText=`position:absolute!important;left:${-left}px!important;top:${-top}px!important;width:${width}px!important;height:${height}px!important;margin:0!important;pointer-events:none!important`;
  shard.append(copy);layer.append(shard);
  // Deterministic variation avoids a uniform grid lifting as one sheet.
  const noise=((x*37+y*19)%17)/17,delay=(1-x/columns)*100+noise*80;
  const dx=(noise-.35)*24,dy=-10-noise*25,angle=(noise-.5)*7;
  tasks.push(animate(shard,[
   {opacity:1,transform:'translate(0,0) scale(1) rotate(0deg)',filter:'blur(0px)'},
   {opacity:.72,transform:`translate(${dx*.35}px,${dy*.4}px) scale(.97) rotate(${angle*.4}deg)`,filter:'blur(.2px)',offset:.38},
   {opacity:0,transform:`translate(${dx}px,${dy}px) scale(.78) rotate(${angle}deg)`,filter:'blur(1.2px)'}
  ],{duration:430+noise*70,delay,easing:'cubic-bezier(.32,0,.35,1)',fill:'forwards'}));
 }
 for(let i=0;i<26;i++){
  const grain=document.createElement('i');grain.className='demo-dust';const n=((i*31)%29)/29;
  grain.style.cssText=`left:${(i*67%97)/100*width}px;top:${(i*43%89)/100*height}px;width:${2+n*3}px;height:${2+n*3}px;background:${i%5===0?'#7c8b62':'#c6c9be'}`;layer.append(grain);
  tasks.push(animate(grain,[{opacity:0,transform:'translate(0,0)'},{opacity:.42,offset:.25},{opacity:0,transform:`translate(${(n-.4)*28}px,${-15-n*30}px) scale(.3)`}],{duration:420,delay:100+n*130,easing:'ease-out',fill:'both'}));
 }
 r.card.style.visibility='hidden';
 return Promise.all(tasks);
}

async function move(r){
 clearInterval(r.timer);r.timer=null;r.state='moved';r.count.hidden=true;
 const focused=document.activeElement===r.primary,version=++r.version;
 if(!r.slot.hidden){r.moving=true;r.card.style.pointerEvents='none';const height=r.slot.getBoundingClientRect().height;
 await Promise.all([
 dissolve(r),
 animate(r.slot,[{height:height+'px',paddingBottom:'16px'},{height:'0px',paddingBottom:'0px'}],{duration:460,delay:220,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'})]);
 }
 if(version!==r.version)return;clearMotion(r);render();increment();
 if(focused&&!dialog.open){const next=records.find(x=>!x.slot.hidden);(next?.primary||nav.querySelector('[data-tab="consider"]')).focus({preventScroll:true});}
}
let selected=null;
const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','demo-dialog-title');dialog.innerHTML='<form><h2 id="demo-dialog-title">发起沟通</h2><p></p><label>备选开始时间<input type="datetime-local" required aria-label="备选开始时间"></label><label>预计时长<select><option>45 分钟</option><option>30 分钟</option><option>60 分钟</option></select></label><label>沟通方式<select><option>线上会议</option><option>线下面谈</option></select></label><div class="demo-error" role="alert"></div><footer><button type="button" data-cancel>取消</button><button class="action-primary" type="submit">发起沟通</button></footer></form>';document.body.append(dialog);
people.forEach((person,index)=>{
 const el=template.cloneNode(true);el.dataset.candidate='example-'+index;el.setAttribute('aria-label',person.name+'，示例候选人');
 el.querySelector('.candidate-name').textContent=person.name;el.querySelector('.candidate-meta').textContent=person.meta;el.querySelector('.candidate-company').textContent='现任 '+person.company;el.querySelector('.candidate-score').textContent=person.score;el.querySelectorAll('.candidate-point strong').forEach((p,i)=>p.textContent=person.points[i]);
 el.querySelectorAll('button:not(.action-primary)').forEach(b=>{b.disabled=true;b.tabIndex=-1});
 const slot=document.createElement('div');slot.className='demo-card-slot';slot.append(el);list.append(slot);
 const r={card:el,slot,person,state:'new',timer:null,version:0,moving:false,primary:el.querySelector('.action-primary'),count:el.querySelector('.candidate-move-countdown')};records.push(r);
 r.primary.onclick=()=>{
 if(r.state==='new'){
 r.state='retained';el.querySelector('.employment-state').insertAdjacentHTML('afterend','<span class="saved-indicator"><img src="assets/savedBookmark.svg" alt="已加入可以考虑"></span>');el.querySelector('.action-outline').hidden=true;r.primary.textContent='发起沟通';r.count.hidden=false;
 const until=Date.now()+5000;function tick(){const remaining=Math.max(0,until-Date.now());r.count.firstChild.textContent=Math.ceil(remaining/1000)+'秒后移入可以考虑';r.count.querySelector('.move-ring').style.strokeDashoffset=100-remaining/50;if(!remaining)move(r);}
 tick();r.timer=setInterval(tick,100);
 }else if(r.state==='retained'||r.state==='moved'){selected=r;dialog.querySelector('form').reset();dialog.querySelector('.demo-error').textContent='';dialog.querySelector('p').textContent=person.name+' · '+person.company.split(' · ')[1];dialog.showModal();}
 };
});
nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{records.filter(r=>r.moving).forEach(clearMotion);active=b.dataset.tab;render();list.scrollTop=0;});
dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{if(!selected)return;if(selected.state==='moved'){clearMotion(selected);active='consider';render();}selected.primary.focus({preventScroll:true});});
dialog.querySelector('form').onsubmit=e=>{e.preventDefault();const time=dialog.querySelector('input').value;if(!time||new Date(time).getTime()<=Date.now()){dialog.querySelector('.demo-error').textContent='请选择晚于当前时间的备选开始时间。';return;}const r=selected;clearInterval(r.timer);r.timer=null;clearMotion(r);r.state='scheduled';r.count.hidden=true;r.primary.textContent='已提交安排';r.primary.disabled=true;active='schedule';render();status.textContent='演示已提交，未发送任何通知。';dialog.close();nav.querySelector('[data-tab="schedule"]').focus();};
window.addEventListener('pagehide',()=>records.forEach(r=>{clearInterval(r.timer);clearMotion(r);}));
render();
})();
