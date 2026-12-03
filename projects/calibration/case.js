'use strict';
const byId=id=>document.getElementById(id);
const suggestions=[
 ['生产级 AI Agent','在职业项目中亲自开发 Agent，并交付给真实用户使用。'],
 ['架构与运维','独立负责后端设计和开发，熟悉生产部署与运维。'],
 ['创业团队经历','在早期创业公司工作过，熟悉小团队的协作方式。'],
 ['Engineer Lead','承担过技术决策、代码审查和团队培养。'],
 ['高并发生产经验','能说明高并发系统的瓶颈、取舍和优化结果。']
];
const candidates=[
 {name:'沈嘉言',meta:'企业智能应用 · 后端技术负责人',detail:'在企业智能应用中接入模型与业务工具，服务约 2,600 名用户。能说明后端架构和上线范围，简历中较少描述本人开发的 Agent 核心模块。'},
 {name:'许致远',meta:'企业 Agent 平台 · 高级后端工程师',detail:'开发工具调用、状态持久化与失败重放模块，产品已交付真实用户。服务拆分由架构负责人确定，上线与 SRE 协作完成。'},
 {name:'周奕川',meta:'招聘 SaaS · 全栈工程师',detail:'在招聘 SaaS 中交付 RAG 问答，约 300 名用户使用。在个人项目里使用 LangGraph 搭建工具调用 Demo。'}
];
const verdicts=['合适','可能合适','不合适'];
const storageKey='xmatrix-ux-case-v1';
let state={criteria:suggestions.slice(0,3).map(x=>x[1]).join('\n'),reviews:{},notes:[]};
try{const data=JSON.parse(localStorage.getItem(storageKey));if(data&&typeof data.criteria==='string'&&data.reviews&&Array.isArray(data.notes))state=data}catch{}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
function element(tag,content,className){const node=document.createElement(tag);node.textContent=content;if(className)node.className=className;return node}
const criteria=byId('criteria');
criteria.value=state.criteria;
function updateChips(){[...byId('chips').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(criteria.value.split('\n').includes(suggestions[i][1]))));byId('save').disabled=!criteria.value.trim()}
for(const [label,value] of suggestions){const b=element('button',label);b.onclick=()=>{let lines=criteria.value.split('\n').filter(Boolean);lines=lines.includes(value)?lines.filter(l=>l!==value):[...lines,value];criteria.value=lines.join('\n');criteria.dispatchEvent(new Event('input'))};byId('chips').append(b)}
criteria.oninput=()=>{updateChips();byId('saved').textContent='待确认'};
byId('save').onclick=()=>{state.criteria=criteria.value.trim();persist();byId('saved').textContent='已确认';renderSummary()};
let current=1;
const drafts={};
function currentDraft(){return drafts[current]??={...(state.reviews[current]||{verdict:'',reason:''})}}
function updateReview(){const d=currentDraft();[...byId('verdicts').children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===d.verdict)));byId('record').disabled=!d.verdict}
function showReceipt(index,review,saved){
  byId('receiptOrigin').textContent=saved?'你的岗位记录':'你的判断草稿';
  byId('receiptName').textContent=candidates[index].name;
  byId('receiptVerdict').textContent=review.verdict || '尚未判断';
  byId('receiptReason').textContent=review.reason || '尚未填写理由';
  byId('receiptStatus').textContent=saved?'已保存到岗位对话':'保存后进入岗位对话';
}
for(const v of verdicts){const b=element('button',v);b.onclick=()=>{currentDraft().verdict=v;updateReview();showReceipt(current,currentDraft(),false)};byId('verdicts').append(b)}
function renderCandidate(){const c=candidates[current];byId('candidate').replaceChildren(element('h3',c.name),element('p',c.meta,'resume-meta'),element('p',c.detail,'resume-text'));byId('pos').textContent=(current+1)+' / 3';byId('prev').disabled=current===0;byId('next').disabled=current===2;byId('reason').value=currentDraft().reason||'';byId('progress').textContent='已判断 '+Object.keys(state.reviews).length+' / 3';updateReview()}
function browseCandidate(index){
  current=index;
  renderCandidate();
  const draft=currentDraft(), stored=state.reviews[current];
  showReceipt(current,draft,!!stored && stored.verdict===draft.verdict && stored.reason===draft.reason);
}
byId('prev').onclick=()=>browseCandidate(current-1);byId('next').onclick=()=>browseCandidate(current+1);byId('reason').oninput=e=>{currentDraft().reason=e.target.value;showReceipt(current,currentDraft(),false)};
byId('record').onclick=()=>{state.reviews[current]={...currentDraft()};persist();showReceipt(current,state.reviews[current],true);const next=[1,2,3].map(n=>(current+n)%3).find(i=>!state.reviews[i]);if(next!==undefined)current=next;renderCandidate();renderSummary();if(next===undefined)byId('progress').textContent='已保存全部 3 份判断'};
function renderSummary(){const box=byId('summary');const ul=element('ul','');for(const l of state.criteria.split('\n').filter(Boolean))ul.append(element('li',l));box.replaceChildren(element('small','已确认的用人重点'),ul);const entries=Object.entries(state.reviews);if(entries.length){box.append(element('small','我的样板判断'));for(const [k,v] of entries){if(!candidates[k])continue;const row=element('p','', 'entry');row.append(element('b',candidates[k].name+' · '+v.verdict));if(v.reason)row.append(document.createElement('br'),document.createTextNode(v.reason));box.append(row)}}byId('messages').replaceChildren(...state.notes.map(n=>element('p',n,'message')))}
byId('noteForm').onsubmit=e=>{e.preventDefault();const value=byId('note').value.trim();if(!value)return;state.notes.push(value);byId('note').value='';persist();renderSummary()};
for(let i=0;i<13;i++)document.querySelector('.units').append(element('i',''));
updateChips();renderCandidate();renderSummary();
if(state.reviews[current])showReceipt(current,state.reviews[current],true);
