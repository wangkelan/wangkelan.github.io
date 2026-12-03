/* Editorial pass: one problem, three decisions, then evidence of delivery. */
(()=>{
const q=s=>document.querySelector(s),text=(s,t)=>{const e=q(s);if(e)e.textContent=t};
const overview=q('#project-overview'),art=q('#product-introduction'),nav=q('.case-reading-index');
q('.opening-motion')?.remove();
if(art&&overview){q('.landscape-intro-heading')?.remove();}
text('.overview-intro>p','Super Agent 服务于企业用人方与招聘交付人员。商业模式转向猎头式服务后，我参与将原有候选人评估工具，升级为围绕岗位持续处理推荐、判断与沟通的协作产品。');
text('.hero-subtitle','帮助用人方判断候选人，与交付团队持续推进招聘');
text('.overview-facts>div:nth-child(2) dd','与团队共同参与整体产品设计，承担 UX 设计，并跟进需求评审、测试验收与使用反馈');
text('.overview-facts>div:nth-child(3) dd','约 2–3 个月，多轮需求逐步落地；与前端、后端及算法研发协作');

if(nav)nav.innerHTML='<a href="#project-overview">项目概览</a><a href="#design-premise">问题起点</a><a href="#experience">工作归属</a><a href="#candidate-reading">用人判断</a><a href="#action-design">AI 执行边界</a><a href="#outcome">落地与复盘</a>';
const caseLink=q('.hero-case-link');if(caseLink)caseLink.href='#project-overview';
text('#design-premise .premise-copy p','旧产品能给出候选人评估，却无法承接评估之后的工作：用人方在群里反馈，交付人员在外部协调，再回到系统同步。设计需要同时解决工作归属、判断依据与执行责任。');
q('#design-premise .premise-links')?.remove();
// Keep the first decision legible before the interactive sequence.
const task=q('#experience');
text('#experience .task-story-heading>p','我与团队共同确定自由对话与招聘任务的分类，并以确认发布连接两者。我的设计工作是让用户清楚区分：什么时候还在讨论，什么时候开始了一项持续招聘的任务。');
task.querySelector('.task-story-heading').insertAdjacentHTML('afterend',`
<section class="structure-reasoning" aria-labelledby="structure-reasoning-title">
 <h3 id="structure-reasoning-title">开始讨论和持续招聘，需要两种不同的组织方式</h3>
 <p>同一个入口要容纳两种状态：用户还在想招什么人，以及已经确定岗位、等待后续推荐。设计需要兼顾开始时的自由和推进中的秩序。</p>
 <div class="structure-options" role="table" aria-label="两种组织方式的适用范围与限制">
  <div class="structure-option" role="row"><h4 role="rowheader">只按对话组织</h4><p role="cell">容易开始，适合补充想法、讨论 JD 和查询进展</p><p role="cell">但持续产生的推荐与反馈需要明确属于哪个岗位，不能只依靠查找聊天记录</p></div>
  <div class="structure-option" role="row"><h4 role="rowheader">一开始就创建岗位</h4><p role="cell">工作归属明确，方便持续查看候选人与安排</p><p role="cell">但用户可能尚未确定岗位要求，过早要求填写完整信息会打断需求讨论</p></div>
 </div>
 <div class="structure-choice"><h4>保留自由对话，以确认发布建立岗位任务</h4><p>先允许需求不完整；形成岗位要求后，由用户核对并发布。后续推荐、讨论与操作回到该岗位。这里多了一次确认，但也明确区分了“正在讨论的想法”和“已经开始的招聘”。</p></div>
</section>`);
q('.structure-takeaway')?.remove();
// State rules support the task model, rather than interrupt the three-decision story.
const life=q('#lifecycle-design');
if(life)life.remove();
// Put the real iteration immediately after the candidate judgement study.
const review=q('.review-decision'),candidate=q('#candidate-reading');
if(review&&candidate){
 review.id='candidate-iteration';q('#outcome').before(review);
 const demo=review.querySelector('.review-demo'),body=review.children[1];
 if(demo)review.children[0].after(demo);
 if(body){body.innerHTML='<div class="review-changes"><section><h4>原位保留，直接发起沟通</h4><p>标记后保留卡片 5 秒，操作区切换为“发起沟通”，让用户无需切换列表即可继续安排。</p></section><section><h4>延迟移入，保留批量筛选节奏</h4><p>未继续操作时，卡片移入“可以考虑”；后续安排通过独立的“沟通安排”入口集中查看。</p></section></div>';}
}
text('#action-design .chapter-heading>p','看完推荐后，用户可能直接说“把陈知行标为可以考虑”。我将查询和修改状态分开设计：查询直接回答；修改状态则先核对人选、目标状态与操作权限，再由用户确认，避免 AI 理解有误时直接改变业务记录。');
text('.decision-notes>p','将“把陈知行标为可以考虑”转换为可核对的对象和目标状态。确认之后，结果回到同一岗位的业务记录。');
text('.rule-ledger>div:first-child h3','哪些交给 AI，哪些由业务规则决定');
text('.rule-ledger>div:first-child p','招聘需求与追问的表达并不固定，AI 的价值在于理解这些表达，并组织可供判断的信息。对象、权限和状态变更则需要明确规则。AI 理解请求后，仍需按这些规则执行，不能自行决定是否推进人选。');
const tradeoffs=q('.candidate-tradeoffs');
text('#candidate-reading .candidate-editorial>p','这一环节要帮助用人方决定是否继续沟通。匹配分可以概括评估，却不能解释推荐原因。我将卡片的阅读顺序调整为沟通条件、岗位相关经历和待确认问题，完整评估仍保留在详情中。');
candidate?.querySelector('.candidate-editorial')?.insertAdjacentHTML('afterend',`
<section class="judgment-reasoning" aria-labelledby="judgment-reasoning-title">
 <h3 id="judgment-reasoning-title">把“这个人多少分”变成“是否值得进一步沟通”</h3>
 <ol class="judgment-sequence">
  <li><h4>先看沟通条件</h4><p>意愿、地点与薪资等信息影响下一步能否推进。缺失时保留未知，不用匹配分代替这些条件。</p></li>
  <li><h4>再看推荐依据</h4><p>将与岗位有关的项目经历和承担的工作放在前面，让用人方知道为什么推荐这个人。</p></li>
  <li><h4>留下需要核实的问题</h4><p>缺少依据的能力不写成结论，而是成为下一次沟通要核实的内容。</p></li>
 </ol>
 <p class="reasoning-tradeoff">卡片因此比单一分数包含更多信息，但不承担完整履历的阅读。只前置影响下一步判断的内容，其余依据留在详情中按需核对。</p>
</section>`);
q('.decision-notes .small-cap')?.remove();
text('#decision-title','先核对人选和目标状态');
text('#action-design .chapter-heading>p','用户既可能询问“陈知行有哪些相关经历”，也可能要求“把陈知行标为可以考虑”。两句话都来自对话，后果却不同：前者帮助理解，后者会改变团队后续处理人选的状态。设计因此需要区分回答问题与执行操作。');
text('.rule-ledger>div:first-child h3','确认放在改变业务状态之前');
text('.rule-ledger>div:first-child p','AI 负责理解自然语言请求，业务规则决定这项操作能否执行。确认卡片让用户核对具体人选与目标状态；操作权限也不能因为来自 AI 对话而被绕过。');
const rules=q('.rule-ledger .rule-table');
if(rules)rules.innerHTML=`
 <div><strong>查询信息：直接回答</strong><p>查询经历或进展不改变业务记录，无需增加确认。信息不足时先澄清，不把猜测当作事实。</p></div>
 <div><strong>修改状态：先核对，再执行</strong><p>将自然语言中的人选与目标状态明确展示出来，由用户确认；理解请求不等于获得执行权限。</p></div>
 <div><strong>推荐依据不足：说明限制</strong><p>候选池过小或缺少强匹配依据时说明限制，保留待确认问题，不替用人方做出推进决定。</p></div>
 <div><strong>操作完成：给出结果</strong><p>反馈具体改变了谁的什么状态，并将结果保留在对应岗位，方便团队接着处理。</p></div>`;
q('.rule-ledger')?.insertAdjacentHTML('afterend',`<div class="execution-tradeoff"><h3>多一次确认，换取执行前的核对机会</h3><p>确认会增加一步操作，因此不应出现在每次对话回复之后。这里将它用于改变业务状态的请求，让用户在执行前检查 AI 的理解，也保留对用人判断的控制。</p><details class="supporting-study"><summary>这部分还需要验证什么 <span aria-hidden="true">＋</span></summary><p>确认卡片是否真的被阅读，用户能否发现人选或目标状态理解有误，以及频繁操作时确认是否成为负担，都需要通过实际使用进一步验证。当前演示说明正常执行路径，不能据此证明生产系统已覆盖权限变化、执行失败或重复提交等异常。</p></details></div>`);
if(tradeoffs){const details=document.createElement('details');details.className='supporting-study candidate-depth';details.innerHTML='<summary>查看候选人信息的排序取舍 <span aria-hidden="true">＋</span></summary>';tradeoffs.before(details);details.append(tradeoffs);}
const team=q('#team-design');
if(team){
 text('#team-design .team-heading h2','让招聘在团队之间继续推进');
 text('#team-design .team-heading>p','确认一次操作，并不意味着招聘结束。用人方还会补充判断，交付人员需要协调候选人与沟通时间。因此，讨论与操作结果保留在对应岗位中，团队再次处理时可以接着已有进展继续。');
 text('#team-design .collaboration-details>h3:last-of-type','在对应岗位查看讨论与操作结果');
 team.querySelector('.team-heading').insertAdjacentHTML('afterend',`<div class="collaboration-reasoning">
 <h3>把讨论留下来，也要说清谁能改变进展</h3>
 <p>同一岗位里，用人方需要表达判断，交付人员需要继续协调。允许大家参与讨论，并不意味着每个人都能修改候选人状态。因此，参与讨论和管理招聘采用不同权限；讨论、被提及的人选和操作结果仍属于同一岗位。</p>
 <p>这个结构保留了团队交流的自由，也让业务操作有明确责任。它不能替代微信中的全部沟通，产品内的进展仍依赖交付人员及时同步。</p>
 </div>`);
 if(art){team.append(art);art.insertAdjacentHTML('beforebegin','<div class="brief-rationale"><h3>招聘简报汇总新推荐与沟通安排</h3><p>岗位内可以查看一项招聘的完整进展；回到首页时，招聘简报汇总不同岗位的新推荐与沟通安排，帮助用户找到下一件需要处理的事。</p></div>');}
}
if(review){
 const lead=document.createElement('div');lead.className='review-context';
 lead.innerHTML='<p>验收时发现，点击“可以考虑”后卡片立即移出，打断了继续安排沟通的操作。调整在原位保留卡片，并即时提供“发起沟通”，兼顾连续安排与批量筛选。</p>';
 const demo=review.querySelector('.review-demo');if(demo)demo.before(lead);
}
const delivery=q('#delivery-design');
if(delivery){
 q('.delivery-support')?.remove();
 delivery.innerHTML=`<header class="contribution-heading"><h2>我的参与贯穿方案讨论、<br>设计与上线后迭代</h2><p>我主要承担 UX 设计，与团队共同讨论产品方案，并持续跟进开发、验收和上线后的使用反馈。</p></header>
 <ol class="contribution-path">
 <li class="contribution-discussion"><h3>需求讨论</h3><p>与团队共同梳理需求、业务规则与方案，明确要解决的问题。</p></li>
 <li class="contribution-primary"><div class="contribution-ux-heading"><h3>UX 设计</h3><span>主要负责</span></div><p>组织产品结构、操作流程与界面，通过原型让方案可以被讨论和验证。</p><figure><img src="assets/superagent-overview-3x.png" alt="岗位工作空间设计：岗位导航、候选人推荐卡片与团队消息入口" width="3840" height="2160" loading="lazy"><figcaption>岗位工作空间：将推荐、判断与协作放回同一岗位。</figcaption></figure></li>
 <li class="contribution-followup"><h3>开发评审</h3><p>与研发核对需求和交互逻辑，沟通实现中的问题。</p></li>
 <li class="contribution-followup"><h3>测试验收</h3><p>参与检查界面实现与连续操作，跟进问题调整。</p></li>
 <li class="contribution-followup"><h3>观察迭代</h3><p>上线后观察实际操作、收集使用数据，将问题带回下一轮设计。</p></li>
 </ol>`;
}
text('.outcome-lead','在约 2–3 个月的多轮迭代中，Super Agent 的相关需求逐步落地。我承担 UX 设计，与团队共同讨论产品方案，并持续参与开发评审、测试验收和使用反馈收集。');
// Remove repeated takeaways: the outcome focuses on what is known and still unverified.
q('.outcome-body dl')?.remove();
const outcome=q('.outcome-body');
if(outcome){
 outcome.querySelectorAll(':scope > p:not(.outcome-lead)').forEach(p=>p.remove());
 outcome.insertAdjacentHTML('beforeend',`<div class="outcome-learning"><h3>验收需要追到用户的下一步</h3><p>“可以考虑”的调整让我重新审视验收范围：状态更新正确，还不够。用户刚完成判断，可能马上安排沟通，也可能继续筛选。设计和验收都需要覆盖这些连续动作，而不能停在一次点击成功。</p></div>
 <div class="reflection-directions"><h3>下一轮，我会优先检查这三个问题</h3><p>以下是基于当前产品结构提出的改进方向，仍需结合实际使用验证。</p>
 <section><h4>外部沟通之后，岗位里的进展是否仍然可信</h4><p>微信沟通与部分协调仍由交付人员承担，进展需要人工同步。把信息集中到岗位后，我还需要确认用户能否看清最近更新时间、下一步由谁处理，以及哪些安排尚未确认。</p><p class="reflection-check">我会观察外部沟通后进展是否及时更新、用人方是否仍需反复询问，再决定优先补充哪些状态提示。</p></section>
 <section><h4>确认卡片是否真的帮助用户发现理解偏差</h4><p>增加确认步骤，不代表用户真的完成了核对。我需要验证用户能否发现人选或目标状态有误，以及发现后能否直接修改，而不必取消后重新描述。</p><p class="reflection-check">通过实际操作观察核对、修改与取消行为，检查用户能否区分“已生成草稿”和“已正式发布”，尤其是在修改草稿后，是否误以为招聘任务已经开始。现有演示主要呈现正常路径；信息缺失与异常路径的完整覆盖仍需结合最终实现验收。先验证确认是否有效，再判断哪些低风险操作可以减少打断。</p></section>
 <section><h4>推荐理由是否足以支持下一步判断</h4><p>把推荐理由放到前面后，用人方是否更容易做判断，还需要验证。我会关注他们仍在追问什么，检查推荐理由是否具体、依据是否清楚，以及待确认问题是否明确。</p><p class="reflection-check">验证时，我会看用户能否找到推进条件、说清推荐依据，并提出有针对性的沟通问题。即使查看详情的次数减少了，也要确认他们没有因此遗漏必要证据。</p></section></div>
 <div class="outcome-validation"><h3>已落地的调整，与尚待验证的效果分开看</h3><p>5 秒延迟移出与“沟通安排”入口已经上线，但现有材料尚不足以证明筛选效率或招聘转化因此提升。后续应结合用户操作与使用数据，检查即时安排是否更顺畅、批量筛选是否受影响，以及找回人选和重复协调是否减少。</p></div>`);

}

q('.case-finale>p')?.remove();
window.dispatchEvent(new Event('resize'));
})();
