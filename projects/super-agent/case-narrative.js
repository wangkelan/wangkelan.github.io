(()=>{
const set=(selector,html)=>{const el=document.querySelector(selector);if(el)el.innerHTML=html;};
// Put the business constraint before the walkthroughs that supply its evidence.
const overview=document.querySelector('#project-overview'),scope=document.querySelector('.scope-shift');
if(overview&&scope){scope.id='design-premise';overview.after(scope);scope.innerHTML=`<div class="premise-copy"><h2 id="shift-title">服务要持续推进，产品却停在评估之后</h2><p>商业模式从联系方式与约面付费转向猎头式服务，产品要承接的已不只是“这个人匹不匹配”，还包括谁来判断、如何安排沟通、后续进度在哪里继续。</p><p>我把多轮需求放回同一条工作链中梳理：先确定工作的归属，再组织判断依据，最后明确人与 AI 的操作边界。下面的旧版体验与实际交付流程，解释了这三个选择的起点。</p></div><div class="premise-links"><a href="#experience"><strong>以岗位承接持续工作</strong><span>开放讨论与已发布任务分开，后续推荐有共同归属</span></a><a href="#candidate-reading"><strong>以事实支持用人判断</strong><span>前置推荐理由与待确认问题，保留完整评估供核对</span></a><a href="#action-design"><strong>以确认约束 AI 执行</strong><span>状态变更由有权限的人确认，结果回到业务记录</span></a></div>`;}
set('.overview-intro>p','这是一个将多轮需求整合呈现的产品设计案例。我参与业务规则讨论，围绕用人方与交付人员，把分散的需求讨论、候选人判断和后续推进组织成连续的工作流程。');
set('.reading-heading h2','先看判断：评估结果为什么还不够');
set('.task-story-heading h2','用岗位组织工作，而不只用对话组织消息');
set('.task-story-heading>p','仅按对话组织信息，能方便开始讨论，却难以承接一个岗位数周的招聘工作；一开始就要求创建岗位，又会打断尚未明确的需求。我与团队共同确定自由对话与招聘任务的分类，并以“确认发布”连接两者。');
set('.task-story-copy article:nth-child(1) h3','不让探索过早变成任务');
set('.task-story-copy article:nth-child(2) h3','用发布确认工作归属');
set('.task-story-copy article:nth-child(3) h3','让推荐沿着任务继续');
set('.decision-chapter>.chapter-heading h2','对话降低表达门槛，<br>确认保留决策边界');
set('.decision-chapter>.chapter-heading>p','有了岗位上下文，AI 可以理解用户要推进什么，但一句自然语言不应直接等同于业务授权。我把信息查询与状态变更分开：查询可以直接回答，改变候选人状态则先展示对象和目标，再由用户确认。代价是多一步操作，换来的是执行前可检查的边界。');
set('.decision-notes .small-cap','');
set('.rule-ledger>div:first-child h3','先确定 AI 可以做什么，再设计它如何回复');
set('.rule-ledger>div:first-child p','操作卡片不是统一的回复模板。我按用户意图区分讨论、查询与执行，整理必要信息、异常条件和结果反馈，并结合使用频率安排优先级。发布 JD 是首批重要入口，因为它决定后续推荐归属。');
set('.team-heading h2','共享上下文，<br>不等于共享操作权限');
set('.team-heading>p','对话与操作放在一起后，新的问题是：参与讨论的人是否都能改变招聘状态？我的设计保留共同的岗位上下文，同时区分“可聊天”与“可管理”。协作入口可以开放，业务操作仍需明确权限与责任。');
set('.lifecycle-intro h2','让客户看到的进度，<br>对应真实发生的业务');
set('.lifecycle-intro>p','前台、交付后台和 Agent 需要共享进度，但不必展示完全相同的内部流程。我根据团队讨论的业务规则，区分业务阶段、客户可见进度、交付归属与待办状态：交付人员完成一个待办，不代表候选人自动进入下一阶段。');
const intro=document.querySelector('.lifecycle-intro');if(intro)intro.insertAdjacentHTML('afterend',`<div class="state-contract"><p><strong>状态归属于“候选人 × 岗位”</strong>同一个人在不同岗位下独立推进，某个岗位归档不应影响其他岗位。</p><p><strong>进度来自业务事实</strong>认领或转交只改变负责人；新增一轮沟通保留上一轮记录，不覆盖已发生的事实。</p></div>`);
set('.lifecycle-foot h3','保留真实流程的复杂性，减少界面的解释负担');
set('.lifecycle-foot p','线下可能已经推进到后续阶段，因此后台支持按核实后的事实跳节点；未经历的节点不应显示为已完成。客户侧呈现相关进度，后台保留处理细节。预计沟通结束与实际评价也分别记录，避免把时间经过当作判断结论。');
set('.delivery-chapter>.chapter-heading h2','用真实评审，检验流程是否连贯');
set('.delivery-chapter>.chapter-heading>p','方案落到操作中，才能暴露结构图里看不见的问题。下面这次“可以考虑”的调整，来自实际评审与验收：业务状态流转是正确的，却打断了用户接下来想做的事。');
const delivery=document.querySelector('#delivery-design'),review=delivery?.querySelector('.review-decision'),shelf=delivery?.querySelector('.process-shelf');
if(review&&shelf){shelf.before(review);shelf.insertAdjacentHTML('beforebegin','<div class="delivery-support"><h3>将这些判断交付为可实现的规则</h3><p>我的交付涵盖信息结构、操作原型与状态规则；前端、后端和算法研发负责对应实现。以下材料按项目内容重新整理，帮助说明设计如何衔接研发。</p></div>');}
set('.outcome-title h2','这次设计改变了什么，<br>还有什么需要验证');
set('.outcome-lead','约 2–3 个月的多轮需求已在公司产品中逐步实现。我的主要贡献，是把用人判断、团队协作与交付进展连接成可持续处理的任务，而不只是增加对话入口。');
set('.outcome-body dl','<div><dt>从分散入口到稳定的工作归属</dt><dd>以岗位承接需求、推荐与后续操作；自由讨论仍保留探索空间。</dd></div><div><dt>从评估结果到可核对的判断依据</dt><dd>卡片先给出推荐事实和待确认问题，完整评估继续支持深入核对。</dd></div><div><dt>从表达意图到有边界的执行</dt><dd>AI 理解请求，权限与确认控制业务动作，前后台状态承接后续交付。</dd></div>');
set('.case-finale>p','我希望 AI 降低的是理解与协调的负担，<br>而不是替用户隐藏判断与责任');
const nav=document.querySelector('.case-reading-index');if(nav)nav.innerHTML='<a href="#project-overview">项目与职责</a><a href="#design-premise">问题与判断</a><a href="#experience">结构取舍</a><a href="#candidate-reading">用人判断</a><a href="#action-design">AI 与协作边界</a><a href="#delivery-design">迭代与复盘</a>';
window.dispatchEvent(new Event('resize'));
})();
