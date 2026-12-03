(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const work=document.querySelector('.reading-workbench'),analysis=document.querySelector('.reading-analysis');let step=0;
 const scenes=[
 ['assets/legacy-list.png','旧版候选人列表原稿局部：匹配指数和 AI 测评完成度','分数差异，未必就是用人差异','交付同学和用人方反馈：除明显低分的人选外，许多分数在实际筛选中没有明显区别。要决定是否沟通，他们仍会逐个点进详情，查看评分依据。','匹配分先依据 JD 与简历生成，完成 AI 面试或 AI Coding 后还会更新。问题不在于缺少评估，而在于用户仍要自己把这些评估翻译成用人判断。'],
 ['assets/legacy-detail-original.png','旧版评估详情原稿局部：必备要求、加分能力与额外优势','展开了维度，也增加了阅读工作','详情把匹配指数拆成必备要求、加分能力和额外优势。用户能看到更细的依据，但仍需要在多个维度之间判断：哪些直接影响这个岗位，哪些可以在沟通中确认。','保留旧版的分维度评估结构，使用示例数据重绘。较高分人选仍难区分的反馈，促使我们重新思考判断信息的组织方式。'],
 ['assets/legacy-ask-original.png','旧版 Ask AI 分屏问答原稿','追问有了入口，判断过程仍然被切开','用户可以提及候选人，让 Ask AI 帮助分析；但列表、详情和右侧问答分别占据不同的操作空间。看完一个人再回到列表，下一次判断又需要重新进入。','这提示我们：对话需要承接具体岗位和候选人的上下文，并把理解之后的操作留在同一个工作过程中。']];
 function show(n){
 step=n;work.dataset.step=n;
 const detail=work.querySelector('.layer-detail'),ask=work.querySelector('.layer-ask');
 detail.inert=n===0;detail.setAttribute('aria-hidden',n===0);ask.inert=n!==2;ask.setAttribute('aria-hidden',n!==2);
 work.querySelector('.read-open').disabled=n!==0;work.querySelector('.read-return').hidden=n===0;
 work.querySelector('.reading-position').textContent=['列表','列表 / 评估详情','列表 / 评估详情 / Ask AI'][n];
 analysis.querySelector('h3').textContent=scenes[n][2];analysis.querySelector('.read-finding').textContent=scenes[n][3];analysis.querySelector('.read-mechanism').textContent=scenes[n][4];
 if(!reduce.matches)analysis.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'ease-out'});
 }
 work.querySelector('.read-open').onclick=()=>{show(1);work.querySelector('.read-ask').focus({preventScroll:true})};
 work.querySelector('.read-ask').onclick=()=>{show(2);work.querySelector('.read-close').focus({preventScroll:true})};
 work.querySelector('.read-close').onclick=()=>{show(1);work.querySelector('.read-ask').focus({preventScroll:true})};
 function reset(){show(0);work.querySelector('.read-open').focus({preventScroll:true})}
 work.querySelector('.read-back').onclick=reset;work.querySelector('.read-return').onclick=reset;
 work.addEventListener('keydown',e=>{if(e.key==='Escape'&&step){e.preventDefault();if(step===2){show(1);work.querySelector('.read-ask').focus({preventScroll:true})}else reset()}});
 document.querySelectorAll('.journey-stop button').forEach(b=>b.onclick=()=>{const d=document.getElementById(b.getAttribute('aria-controls')),opening=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',opening);d.getAnimations().forEach(a=>a.cancel());const from=d.getBoundingClientRect().height;d.hidden=false;const target=opening?d.scrollHeight:0;if(reduce.matches){d.hidden=!opening;return}d.animate([{height:from+'px',opacity:opening?0:1},{height:target+'px',opacity:opening?1:0}],{duration:260,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=()=>{d.hidden=!opening}});
 const journey=document.querySelector('.journey');let ticking=false;function update(){ticking=false;const r=journey.getBoundingClientRect();journey.style.setProperty('--journey-progress',Math.max(0,Math.min(1,(innerHeight*.85-r.top)/(Math.min(r.height,innerHeight)*.9))))}addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update)}},{passive:true});update();
})();
