'use strict';
const studies = [
  {
    name:'沈嘉言', role:'后端技术负责人', verdict:'不合适',
    entries:[
      {label:'工作项目', title:'企业智能应用', text:'应用已上线，服务约 2,600 名用户。', highlight:'约 2,600 名用户'},
      {label:'本人职责', title:'业务工具接入', text:'接入模型与业务工具，负责权限校验和生产监控。', highlight:'接入模型与业务工具'}
    ],
    feedback:'没啥 AI agent 开发经验'
  },
  {
    name:'许致远', role:'高级后端工程师', verdict:'可能合适',
    entries:[
      {label:'工作项目', title:'企业 Agent 平台', text:'开发工具调用、状态持久化与失败重放模块，产品已交付真实用户。', highlight:'工具调用、状态持久化与失败重放'},
      {label:'协作范围', title:'服务拆分与生产发布', text:'服务拆分由架构负责人确定，上线与 SRE 协作完成。', highlight:'与 SRE 协作完成'}
    ],
    feedback:'在每个项目中的职责写的不清晰，不确定具体是执行还是端到端负责的。可能需要结合AI面试判断'
  },
  {
    name:'周奕川', role:'全栈工程师', verdict:'不合适',
    entries:[
      {label:'工作项目', title:'招聘顾问的 AI 检索与问答', text:'上线后，约 300 名业务用户日常使用这项问答功能。', highlight:'约 300 名业务用户'},
      {label:'个人项目', title:'开源工具调用实验', text:'在个人 GitHub 项目中，用 LangGraph 实现工具调用、状态保存与失败重试。', highlight:'用 LangGraph 实现工具调用'}
    ],
    feedback:'AI agent开发的经验太浅了'
  }
];
const consoleView = document.querySelector('.review-console');
const consoleIndex = consoleView.querySelector('.console-index');
const consoleButtons = [];
const records = studies.map(sample => {
  const record = element('dl', '', 'resume-entries');
  for (const {label, title, text, highlight} of sample.entries) {
    const row = element('div', '', 'resume-row');
    const detail = element('dd', '');
    const copy = element('p', '');
    const [before, after] = text.split(highlight);
    copy.append(before, element('mark', highlight), after);
    detail.append(element('strong', title), copy);
    row.append(element('dt', label), detail);
    record.append(row);
  }
  consoleView.querySelector('.console-evidence').append(record);
  return record;
});
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const selectionMark = element('span', '', 'roster-selection');
selectionMark.setAttribute('aria-hidden', 'true');
let activePreview = 1;
let swapAnimation;
let selectionTravel;

function choosePreview(index, animate = true) {
  if (animate && activePreview === index) return;
  const previousMark = animate && !reducedMotion.matches ? selectionMark.getBoundingClientRect() : null;
  selectionTravel?.cancel();
  consoleButtons[index].prepend(selectionMark);
  if (previousMark) {
    const target = selectionMark.getBoundingClientRect();
    const dx = previousMark.left - target.left;
    const dy = previousMark.top - target.top;
    selectionTravel = selectionMark.animate([
      {transform: `translate(${dx}px, ${dy}px)`}, {transform: 'none'}
    ], {duration: 220, easing: 'cubic-bezier(.2,.76,.25,1)'});
  }
  activePreview = index;
  swapAnimation?.cancel();
  consoleButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  const page = String(index+1).padStart(2,'0')+' / 03';
  consoleView.querySelector('.console-count').textContent = page;
  consoleView.querySelector('.console-person h2').textContent = studies[index].name;
  consoleView.querySelector('.console-person span').textContent = studies[index].role;
  records.forEach((record,i) => {
    record.inert = i !== index;
    record.toggleAttribute('data-current', i === index);
  });
  consoleView.querySelector('.console-outcome strong').textContent = studies[index].verdict;
  consoleView.querySelector('.console-outcome').dataset.decision = studies[index].verdict;
  consoleView.querySelector('.console-reason p').textContent = '“' + studies[index].feedback + '”';
  if (animate && !reducedMotion.matches) {
    swapAnimation = records[index].animate([{opacity: .68}, {opacity: 1}], {duration: 145, easing: 'ease-out'});
  }
}
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    selectionTravel?.cancel();
    swapAnimation?.cancel();
  }
});
for (const [index, sample] of studies.entries()) {
  const quickChoice = element('button', '');
  const fileIcon = new Image(19, 21);
  fileIcon.src = 'experience/product/assets/1214-4557-imgIconDocument.svg';
  fileIcon.alt = '';
  const fileLabel = element('span', '', 'roster-label');
  fileLabel.append(element('strong', sample.name), element('small', sample.role));
  quickChoice.append(fileIcon, fileLabel);
  quickChoice.type = 'button';
  quickChoice.setAttribute('aria-controls','console-candidate');
  quickChoice.addEventListener('click', () => choosePreview(index));
  consoleIndex.append(quickChoice);
  consoleButtons.push(quickChoice);
}
choosePreview(1, false);
