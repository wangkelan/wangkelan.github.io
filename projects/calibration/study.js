'use strict';
const studies = [
  {
    name:'沈嘉言', verdict:'不合适', reason:['缺少本人开发 ', 'Agent 核心模块', '的证据。'],
    cells:[['known','约 2,600 名用户'],['open','工具接入明确'],['known','后端技术负责']],
    question:'具体实现过哪段 Agent 逻辑？',
    evidence:'企业应用已上线。简历展开的是工具接入、权限校验与生产监控。',
    feedback:'没啥 AI agent 开发经验'
  },
  {
    name:'许致远', verdict:'可能合适', reason:['要核实架构决策', '与运维的', '独立负责范围。'],
    cells:[['known','已交付用户'],['known','工具调用与状态管理'],['open','与 SRE 协作发布']],
    question:'架构由谁拍板，上线后谁负责？',
    evidence:'许致远开发了工具调用和任务状态模块。服务拆分由架构负责人确定，生产发布与 SRE 协作完成。',
    feedback:'在每个项目中的职责写的不清晰，不确定具体是执行还是端到端负责的。可能需要结合AI面试判断'
  },
  {
    name:'周奕川', verdict:'不合适', reason:['Agent 编排', '来自个人项目。'],
    cells:[['known','RAG 约 300 人'],['split','个人项目中实现'],['open','范围待核实']],
    question:'有用户的产品里，哪一段用到了 Agent？',
    evidence:'招聘 RAG 问答交付给约 300 名业务用户。多步工具调用、状态保存和失败重试来自个人 LangGraph 项目。',
    feedback:'AI agent开发的经验太浅了'
  }
];
const picker=byId('studyChoices');
const body=byId('studyBody');
const studyButtons=[];
const coverChoices = byId('coverChoices');
const coverReading = byId('coverReading');
const coverButtons = [];
const coverSheets = [];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let activePreview = 1;
let swapAnimation;

function makeCoverSheet(sample, index) {
  const sheet = element('article', '', 'viewer-sheet');
  const evidence = element('div', '', 'viewer-evidence');
  evidence.append(element('h2', sample.name), element('p', candidates[index].meta, 'viewer-role'),
    element('p', candidates[index].detail, 'viewer-quote'));
  const judgment = element('div', '', 'viewer-judgment');
  judgment.append(element('span', sample.verdict, 'verdict-answer'));
  const reason = element('p', '');
  for (const phrase of sample.reason) reason.append(element('span', phrase, 'reading-phrase'));
  judgment.append(element('small', '判断理由'), reason);
  sheet.append(evidence, judgment);
  return sheet;
}
function choosePreview(index, animate = true) {
  if (animate && activePreview === index) return;
  const direction = Math.sign(index - activePreview);
  activePreview = index;
  swapAnimation?.cancel();
  coverButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  coverSheets.forEach((sheet, i) => {
    sheet.toggleAttribute('data-current', i === index);
    sheet.setAttribute('aria-hidden', String(i !== index));
  });
  byId('coverPage').textContent = String(index + 1).padStart(2, '0') + ' / 03';
  if (animate && !reducedMotion.matches) {
    swapAnimation = coverSheets[index].animate(
      [{opacity: .25, transform: 'translateX(' + direction * 12 + 'px)'}, {opacity: 1, transform: 'none'}],
      {duration: 370, easing: 'cubic-bezier(.2,.7,.24,1)'}
    );
  }
}
for (const [index, sample] of studies.entries()) {
  const button = element('button', sample.name);
  button.type = 'button';
  button.setAttribute('aria-controls', 'coverReading');
  button.addEventListener('click', () => choosePreview(index));
  coverChoices.append(button);
  coverButtons.push(button);
  coverSheets.push(makeCoverSheet(sample, index));
}
coverReading.replaceChildren(...coverSheets);
choosePreview(1, false);
for (const paper of document.querySelectorAll('.fan-paper')) {
  paper.addEventListener('click', () => {
    const index = Number(paper.dataset.sample);
    choosePreview(index);
    coverButtons[index].focus({preventScroll: true});
    coverReading.closest('figure').scrollIntoView({block:'center', behavior:reducedMotion.matches ? 'instant' : 'smooth'});
  });
}
function showStudy(index) {
  const sample=studies[index];
  studyButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(index===i)));
  const reading=element('div','','proof-question');
  reading.append(element('small',sample.name+' · 下一步核实'),element('h3',sample.question));
  const evidence = element('div','','sample-passage');
  evidence.append(element('small','简历里的经历'),element('p',sample.evidence));
  const note = element('aside','','sample-annotation');
  note.append(element('small','CTO 原话 · '+sample.verdict),element('blockquote','“'+sample.feedback+'”'));
  body.replaceChildren(evidence,note,reading);
}
for(const [index,sample] of studies.entries()){
  const cell=element('th','');cell.scope='col';
  const button=element('button',sample.name);button.type='button';
  button.setAttribute('aria-controls','studyBody');button.onclick=()=>showStudy(index);
  studyButtons.push(button);cell.append(button);picker.append(cell);
}
const proofRows=byId('proofRows');
const statusLabels={known:'有记录',open:'需核实',split:'另一个项目'};
['用户与上线','Agent 核心开发','后端职责','CTO 判断'].forEach((label,index)=>{
  const row=element('tr','');
  const header=element('th',label);header.scope='row';row.append(header);
  for(const sample of studies){
    const cell=element('td','');
    if(index===3)cell.append(element('b',sample.verdict));
    else {
      const [status,text]=sample.cells[index];
      const key=element('span',statusLabels[status],'proof-key '+status);
      cell.append(key,element('span',text,'proof-value'));
    }
    row.append(cell);
  }
  proofRows.append(row);
});
showStudy(1);
const prompts={'合适':'哪段具体经历让你愿意推进？','可能合适':'还要核实哪个决策、模块或职责范围？','不合适':'哪段经历与岗位要求有差距？'};
function reflectVerdict(){const chosen=document.querySelector('#verdicts [aria-pressed=true]');document.getElementById('reason').placeholder=chosen?prompts[chosen.textContent]:'你看重哪段经历，或还想了解什么？'}
new MutationObserver(reflectVerdict).observe(document.getElementById('verdicts'),{attributes:true,subtree:true,attributeFilter:['aria-pressed']});
reflectVerdict();
