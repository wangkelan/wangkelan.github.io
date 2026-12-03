(() => {
'use strict';
const make=(id,title,lead,body)=>{const el=document.createElement('section');el.className='product-analysis';el.id=id;el.setAttribute('aria-labelledby',id+'-title');el.innerHTML=`<header class="analysis-heading"><h2 id="${id}-title">${title}</h2><p>${lead}</p></header>${body}`;return el;};
const pair=(title,body)=>`<article><h3>${title}</h3>${body}</article>`;
const p=t=>`<p>${t}</p>`;
const task=document.querySelector('#experience');if(!task)return;

const entry=make('task-entry-rules','发布是一个业务承诺，不只是一次发送','同样提到“招聘”，可能是在探索需求，也可能已经准备开始。入口设计需要区分讨论、草稿和正式任务。',`
<div class="analysis-rule-list">
${pair('还在讨论：先帮助用户把问题说清楚',p('用户只表达一个模糊方向时，保留自由对话。此时强制创建岗位，会把尚未成形的想法过早固化成任务，也增加后续清理成本。'))}
${pair('准备发布：把自然语言变成可核对的草稿',p('Scope 定义了从用户描述中整理岗位信息、缺失关键信息时补问，以及 JD 草稿与编辑入口。卡片的作用是让用户检查 AI 整理出的内容，而不是用结构化界面替代所有讨论。'))}
${pair('确认之后：才进入持续招聘',p('发布新 JD 在 Scope 中属于需要明确确认的操作，不能仅凭一条自由文本直接发布。用户通过确认动作建立任务，后续推荐与反馈才有稳定归属。'))}
</div>
<div class="analysis-note"><h3>什么时候需要卡片？</h3><p>当信息需要被逐项核对、编辑，或即将形成业务承诺时，卡片比一段聊天回复更适合。普通讨论仍使用自然语言；不为每次回复增加一个确认步骤。</p></div>
`);
task.after(entry);

const candidate=document.querySelector('#candidate-reading');
if(candidate){
 const notes=document.createElement('div');notes.id='recommendation-reasoning';notes.className='candidate-design-notes';
 notes.innerHTML='<div class="candidate-note-columns"><section><h3>区分信息来源，保留待确认项</h3><p>AI 从履历与 JD 中提炼推荐依据，交付人员录入候选人意愿。缺失信息保留待确认，不将推断视为核实结果。</p></section><section><h3>只前置影响下一步判断的信息</h3><p>字段需有可信来源，并能持续维护。推荐卡承载推进所需的信息，完整履历与评估保留在详情中。</p></section></div>';
 candidate.querySelector('.candidate-tradeoffs')?.replaceWith(notes);
}

const action=document.querySelector('#action-design');
if(action){
const agentMark='<div class="ra-agent"><img src="product/assets/flow-imgAvatar.svg" alt=""><strong>xMatrix</strong></div>';
const plusIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg>';
const sendIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 11 6-6 6 6M12 5v14"/></svg>';
const micIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11v1a6 6 0 0 0 12 0v-1M12 18v3M9 21h6"/></svg>';
const asset=(name)=>`<img src="product/assets/${name}.svg" alt="">`;
const replyTools=`<div class="ra-reply-tools" aria-hidden="true">${asset('flow-imgIconIQuote')}${asset('flow-imgIconICopy')}${asset('flow-imgIconILike')}${asset('flow-imgIconIDislike')}</div>`;
const frame=(title,body,placeholder)=>`<div class="ra-stage"><div class="ra-product" role="img" aria-label="xMatrix ${title}产品界面示意"><aside class="ra-sidebar"><img class="ra-logo" src="product/assets/imgGroup1.svg" alt="xMatrix"><div class="ra-nav-main"><span>招聘简报</span><span>新对话</span></div><div class="ra-nav-label">进行中招聘任务</div><div class="ra-nav-item ${title==='AI 全栈工程师'?'is-current':''}">AI 全栈工程师</div><div class="ra-nav-item">后端开发工程师</div><div class="ra-nav-recent"><div class="ra-nav-label">最近对话</div><div class="ra-nav-item ${title!=='AI 全栈工程师'?'is-current':''}">讨论研发团队的招聘计划</div><div class="ra-nav-item">本周招聘进展总结</div></div></aside><div class="ra-workspace"><div class="ra-product-top"><span>${title}</span><span class="ra-top-more">···</span></div><div class="ra-thread">${body}${replyTools}</div><div class="ra-composer"><span class="ra-compose-icon" aria-hidden="true">${plusIcon}</span><span class="ra-compose-placeholder">${placeholder}</span><span class="ra-compose-mic" aria-hidden="true">${micIcon}</span><span class="ra-compose-send" aria-hidden="true">${sendIcon}</span></div></div></div></div>`;
const response=make('agent-response-rules','先判断用户要完成什么，再选择响应形式','需求不清时追问，判断人选时提供依据，改变业务状态前请用户确认。',`
<div class="response-architecture">
 <section class="ra-explore">
  <header><span class="ra-kind">自由对话</span><h3>需求还不明确，就继续讨论</h3></header>
  ${frame('讨论研发团队的招聘计划',`<p class="ra-user">我们可能需要一个懂 AI 的工程师。</p>${agentMark}<p class="ra-answer">更希望他探索应用方向，还是负责开发落地？</p>`, '继续讨论招聘需求…')}
  <p class="ra-caption">先澄清招聘目标，尚未明确的需求不直接创建岗位。</p>
 </section>
 <section class="ra-read">
  <header><span class="ra-kind">岗位对话</span><h3>看人选时，把依据放在卡片里</h3></header>
  ${frame('AI 全栈工程师',`${agentMark}<p class="ra-answer">为这个岗位找到 3 位值得关注的候选人。</p><div class="ra-candidate" aria-label="已有候选人推荐卡片局部">
   <div class="ra-person"><strong>陈知行</strong><span>7 年经验 · 本科 · 在职</span><b>93.1<small>非常匹配</small></b></div>
   <div class="ra-evidence-label">xMatrix 推荐要点</div><p>开发企业知识助手，负责检索问答与权限校验</p>
   <p>使用 React 与 Python 完成业务界面、API 和任务处理</p>
   <div class="ra-unknown">大规模服务性能经验需确认</div>
   <div class="ra-candidate-foot"><span class="ra-quote">${asset('flow-imgIconIQuote')}引用</span><span>不合适</span><span class="ra-ui-primary">可以考虑</span></div>
  </div>`, '发送团队消息，@招聘助理 提问…')}
  <p class="ra-caption">推荐依据与待确认项一起呈现，是否推进仍由用人方判断。</p>
 </section>
 <section class="ra-execute">
  <header><span class="ra-kind">操作确认</span><h3>改变状态前，先核对这次操作</h3><p>查询经历可以直接回答；修改候选人状态前，先核对人选、目标状态与操作权限，再由用户确认。</p></header>
  <div class="ra-execution-content">
   ${frame('AI 全栈工程师',`<p class="ra-user">把陈知行标记为可以考虑。</p>${agentMark}<div class="ra-confirmation" aria-label="已有操作确认界面局部"><div class="ra-confirm-title">确认标记候选人<span>待确认</span></div><div class="ra-confirm-person"><strong>陈知行</strong><span>AI 全栈工程师 · 新推荐</span></div><div class="ra-state"><span>目标状态</span><strong>可以考虑</strong></div><div class="ra-confirm-foot"><span class="ra-cancel">取消</span><span>查看详情</span><span class="ra-ui-primary">确认标记</span></div></div><p class="ra-after-card">确认后，将陈知行标记为「可以考虑」。</p>`, '继续讨论这个岗位…')}


  </div>
 </section>
</div>
<p class="ra-closing-principle">确认不是每次对话的必经步骤，<br>而是改变业务状态前的一次核对机会。</p>`);response.querySelectorAll('.ra-explore,.ra-read,.ra-execute').forEach(scene=>{
 const stage=scene.querySelector('.ra-stage');
 const product=stage.querySelector('.ra-product');
 const browser=document.createElement('div');browser.className='ra-browser';
 browser.innerHTML=`<div class="ra-browser-bar" aria-hidden="true"><div class="ra-window-dots"><i></i><i></i><i></i></div><div class="ra-browser-nav"><img class="ra-back" src="product/assets/imgIconChevronRight.svg" alt=""><img src="product/assets/imgIconChevronRight.svg" alt=""></div><div class="ra-address">xMatrix · 工作空间</div><img class="ra-refresh" src="product/assets/imgIconRefresh.svg" alt=""></div>`;
 stage.append(browser);browser.append(product);
 const caption=scene.querySelector(':scope > .ra-caption');
 if(caption) scene.querySelector(':scope > header').append(caption);
});action.before(response);}

const team=document.querySelector('#team-design');
if(team){team.append(make('recruitment-continuity','一次操作完成后，谁继续推进？','候选人生命周期设计要连接企业、交付人员和 Agent。状态不能只告诉用户“按钮成功”，还要准确表达实际业务走到了哪里。',`
<div class="analysis-table-wrap"><table><caption>四种信息必须分开表达</caption><thead><tr><th scope="col">维度</th><th scope="col">回答的问题</th><th scope="col">不能混淆的边界</th></tr></thead><tbody>
<tr><th scope="row">招聘进展</th><td>这个人选在该岗位推进到哪里？</td><td>同一人在不同岗位下的状态独立</td></tr><tr><th scope="row">客户可见状态</th><td>用户当前需要知道什么？</td><td>后台记录不等于全部向客户公开</td></tr><tr><th scope="row">交付归属</th><td>谁负责继续处理？</td><td>认领或转交不代表招聘阶段改变</td></tr><tr><th scope="row">待办处理</th><td>这件具体工作是否处理完？</td><td>待办完结不等于人选自动进入下一阶段</td></tr>
</tbody></table></div>
<div class="analysis-reading">${pair('发起沟通，不等于已经约好',p('“时间确认中”表达正在协调；“待沟通”需要明确的已确认时间。多个备选时间不能替代一个最终安排，Agent 也不能把提交请求直接说成已约好。'))}${pair('下一轮沟通，不能覆盖上一轮事实',p('生命周期 PRD 要求保留每一轮安排与结果。新增沟通是新的后续工作，修改历史资料不应回退或伪造当前进展。'))}${pair('业务可能在线下先发生',p('PRD 允许依据已核实事实向后续节点推进，支持线下已推进后的补录。界面区分经历过、未经历与当前节点，避免画出一条并未真实发生的完整流程。'))}${pair('时间到达与事实核实要区分',p('系统按计划时间结束而更新状态，与客户或交付人员确认实际沟通完成，不是同一种证据。需要保留来源与实际情况，不能把计划推断包装成已核实事实。'))}</div>
<details><summary>可靠性边界：哪些还需要继续确认</summary><p>生命周期材料仍列出了跨端同步成功的定义、并发修改、重复提交、失败重试和旧通知失效等待确认问题。作品集将它们作为系统设计需要追问的边界，不声称生产系统已经全部覆盖。</p></details>
<p class="analysis-source">依据：候选人全生命周期管理 PRD。以上为规则分析，不等同于全部规则已上线。</p>`));
team.append(make('attention-and-resume','主动协助，也要尊重用户的注意力','当用户同时招聘多个岗位，只有岗位内完整记录还不够。用户需要知道哪些事值得现在处理，以及从哪里继续。',`
<div class="analysis-reading">${pair('岗位是工作上下文，简报是回来的入口',p('岗位内保存完整讨论和进展；跨岗位简报汇总新推荐与沟通安排。两者分别服务深入处理与快速扫描，避免用户逐个岗位寻找待办。'))}${pair('区分状态更新与待处理事项',p('并非每次状态变化都值得打断用户。设计通知时，需要明确事件、接收对象、需要采取的动作，以及点击后返回的岗位和人选上下文。'))}</div>
<div class="analysis-note"><h3>通知的价值在于接上工作</h3><p>一条提醒如果只告诉用户“有更新”，却无法找到对应人选与待处理事项，仍然把理解成本留给了用户。需要检查提醒与实际任务是否一致，而不是只检查通知是否发送成功。</p></div>
<p class="analysis-source">周报记录了各渠道通知、整体框架与相关卡片设计；通知静默、去重和旧消息失效的具体策略，在生命周期材料中仍有待确认项。</p>`));}

window.dispatchEvent(new Event('resize'));
})();


