'use strict';
const trial = byId('trial');
const pane = byId('trialPane');
const panels = ['.editor', '.resume', '.thread'].map(selector => {
  const node = document.querySelector(selector);
  const anchor = document.createComment('product panel');
  node.before(anchor);
  return {node, anchor};
});
let stage = 0;
let trialOpener;
function restorePanels() {
  for (const {node, anchor} of panels) {
    if (pane.contains(node)) anchor.after(node);
  }
}
function showStage(index) {
  restorePanels();
  pane.replaceChildren();
  stage = index;
  Array.from(byId('steps').children).forEach((item,i) => {
    if (i === stage) item.setAttribute('aria-current','step');
    else item.removeAttribute('aria-current');
    item.classList.toggle('done',i<stage);
  });
  byId('trialBack').hidden = stage === 0;
  byId('trialStatus').textContent = ['全栈 Engineer Lead · 实验岗位','可点选，也可手写','参考简历 · 模拟人选','本次体验的岗位记录'][stage];
  if (stage === 0) {
    const card = element('article','','trial-jd');
    card.append(element('small','发布新职位'),element('h3','全栈工程师'),element('p','四川超矩科技有限公司 · Engineer Lead'));
    const list=element('dl','');
    for (const [title,detail] of [
      ['岗位职责','主导后端架构、开发与生产运维，带领小型工程团队。'],
      ['核心要求','有 AI Agent 实际开发经验，参与过从设计到上线的项目。'],
      ['工作环境','早期创业团队，需要在有限资源下独立推进交付。']
    ]) list.append(element('dt',title),element('dd',detail));
    const publish=element('button','确认岗位，开始校准','solid');
    publish.type='button';
    publish.onclick=()=>showStage(1);
    card.append(list,publish);
    pane.append(card);
  } else {
    pane.append(panels[stage-1].node);
    if (stage === 3) {
      const finish=element('button','完成体验','solid finish');
      finish.onclick=()=>trial.close();
      pane.append(finish);
    }
  }
  if (trial.open) pane.focus({preventScroll:true});
  trial.scrollTop=0;
}
pane.tabIndex=-1;
function openExperience(event){
  trialOpener=event.currentTarget;
  showStage(0);
  trial.showModal();
  document.body.classList.add('trial-open');
};
byId('openTrial').onclick=openExperience;
byId('endTrial').onclick=openExperience;
byId('trialBack').onclick=()=>showStage(Math.max(0,stage-1));
byId('closeTrial').onclick=()=>trial.close();
trial.addEventListener('close',()=>{
  restorePanels();
  document.body.classList.remove('trial-open');
  trialOpener?.focus({preventScroll:true});
});
byId('save').addEventListener('click',()=>{
  if (!trial.open || stage!==1) return;
  const first=candidates.findIndex((_,i)=>!state.reviews[i]);
  current=first<0?0:first;
  renderCandidate();
  showStage(2);
});
byId('record').addEventListener('click',()=>{
  if(trial.open && stage===2 && Object.keys(state.reviews).length===3) showStage(3);
});
