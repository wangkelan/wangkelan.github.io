(()=>{
const link=(name,url)=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>';
const handoff=document.querySelector('.handoff-insight');
if(handoff){handoff.className='design-reflection reflection-complexity';handoff.id='complexity-reflection';handoff.innerHTML='<div class="reflection-margin"><h3>设计要减少反复查找，而不是隐藏人工工作</h3></div><div class="reflection-content"><p>这些流程说明，问题不只是缺少一个聊天入口。用人方仍需判断人选，交付人员仍需协调；产品需要把相关信息与进展放在一起，减少来回查找和同步。</p></div>';}
const task=document.querySelector('.task-story-copy article');
if(task)task.insertAdjacentHTML('beforeend','<p class="principle-inline">复盘：沿用熟悉的对话方式，让用户容易开始；岗位任务则为长期跟进建立明确归属。'+link('Jakob 定律','https://lawsofux.com/jakobs-law/')+'</p>');
const candidate=document.querySelector('.candidate-decisions');
if(candidate)candidate.insertAdjacentHTML('afterend','<p class="principle-inline candidate-principle" id="cognitive-reflection">复盘：简洁不等于信息少。应减少的是用户寻找、记忆和拼接依据的工作。'+link('认知负荷','https://lawsofux.com/cognitive-load/')+'</p>');
const opening=document.querySelector('.case-opening');
if(opening)opening.insertAdjacentHTML('afterend','<nav class="case-reading-index" aria-label="设计过程目录"><a href="#project-overview">项目概览</a><a href="#legacy-title">背景与问题</a><a href="#experience">任务结构</a><a href="#candidate-reading">推荐与判断</a><a href="#action-design">协作与执行</a><a href="#delivery-design">交付与复盘</a></nav><section class="project-overview" id="project-overview" aria-labelledby="overview-title"><div class="overview-intro"><h2 id="overview-title">从候选人评估工具，<br>到以岗位为中心的 AI 招聘协作产品</h2><p>商业模式转向猎头式招聘服务后，产品需要承接评估之后的判断、协作与持续跟进。这次设计围绕用人方和交付人员，把需求讨论、候选人推荐与业务操作组织到对应岗位中。</p></div><dl class="overview-facts"><div><dt>服务谁</dt><dd>用人方判断是否推进；交付人员跟进候选人，并协调产品外的沟通。</dd></div><div><dt>我的工作</dt><dd>作为产品体验设计师，参与需求与业务规则讨论，将岗位、候选人和协作流程组织成产品结构，完成交互、界面与可操作原型，并跟进开发验收。</dd></div><div><dt>协作与落地</dt><dd>约 2–3 个月，整合多轮需求。与前端、后端、算法研发协作；业务方向与规则共同讨论，生产实现由研发负责。Super Agent 已在公司产品中实现。</dd></div></dl></section>');
document.querySelectorAll('.hero-case-link,.hero-scroll').forEach(a=>a.href='#project-overview');
})();
