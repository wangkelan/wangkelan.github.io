(()=>{
 const records=[
 {title:'本周招聘进展总结',messages:[['user','帮我看看目前整体招聘进展，哪些事情需要优先处理？'],['agent','目前有 6 个岗位在持续招聘。AI 全栈工程师已有 8 位候选人，其中 3 位新推荐、2 位可以考虑、2 位进入沟通安排，另有 1 位已归档。\n\n建议先处理两件事：\n• 确认林泽的备选沟通时间。\n• 查看陈知行、许安和吴博的推荐信息，再决定是否进一步沟通。\n\n其他岗位仍在持续寻访，有新的推荐后会更新到对应招聘任务。'],['user','AI 全栈工程师先推进，其他岗位继续找。已经安排沟通的那两位，现在是什么情况？'],['agent','林泽还在等待时间确认；唐可的沟通时间已确认。你可以在「沟通安排」查看具体时间，也可以进入 AI 全栈工程师的招聘任务继续处理。']]},
 {title:'讨论研发团队的招聘计划',messages:[['user','研发团队接下来准备扩充，想先讨论一下招聘顺序。'],['agent','可以先按项目的交付需求梳理。团队目前最缺哪一部分能力？是前后端交付、AI 应用落地，还是数据处理？'],['user','优先补充能独立做 AI 应用落地的人，数据岗位可以晚一点。'],['agent','那可以优先推进 AI 全栈工程师，重点看真实项目中的交付范围、工具调用和检索系统经验。数据岗位先梳理职责与团队分工，明确后再启动招聘。']]},
 {title:'讨论新岗位的要求',messages:[['user','我想招一位后端工程师，先帮我梳理一下要求。'],['agent','好的。先确认工作地点、主要技术栈，以及这个岗位最需要解决的问题。'],['user','成都，Python 为主，需要负责 API 和任务队列，3 年以上经验。薪资还没确定。'],['agent','目前可以整理为：\n\n岗位：后端工程师\n工作地点：成都\n经验：3 年以上\n主要职责：负责 Python API 开发、异步任务队列与服务稳定性。\n\n薪资范围和团队分工还需要补充。我们可以继续完善，确认后再发布岗位。'],['user','先保留这些内容，我和团队确认薪资后再继续。']]}
 ];
 let current=records[0];
 const panel=document.createElement('section');panel.className='free-history';panel.setAttribute('aria-label','自由对话记录');document.body.append(panel);
 const baseScene=setScene,baseExtra=activateExtra;
 function leave(){window.sharedComposer.cancelVoice();document.body.classList.remove('free-history-mode');document.querySelectorAll('#recent .active').forEach(b=>b.classList.remove('active'))}
 activateExtra=function(v){leave();return baseExtra(v)};
 setScene=function(v){leave();baseScene(v);if(v==='chat')show(current)};
 function show(record){current=record;document.body.classList.add('free-history-mode');$('newChat').classList.remove('active');document.querySelectorAll('#tasks .active').forEach(b=>b.classList.remove('active'));document.querySelectorAll('#recent button').forEach(b=>b.classList.toggle('active',b.querySelector('span')?.textContent===record.title));panel.innerHTML=`<header class="free-history-head">${esc(record.title)}</header><div class="free-history-scroll"><div class="free-history-stream">${record.messages.map(([role,text])=>role==='user'?`<div class="free-user"><p>${esc(text)}</p></div>`:`<article class="free-agent"><div class="agent-label">${flowIcon('imgAvatar')}招聘助理 <small>AI</small></div><p>${esc(text)}</p></article>`).join('')}</div></div><div class="free-history-bottom"><form class="free-history-form thread-composer cx-composer"><div class="cx-attachments" hidden></div><div class="cx-composer-content"><textarea rows="1" aria-label="自由对话消息" placeholder="输入消息，或补充候选人的筛选条件…">${esc(record.draft||'')}</textarea></div><div class="cx-composer-actions"><button type="button" class="cx-icon" data-attach aria-label="添加附件"><img src="product/assets/1264-30064-imgIconPlus.svg" alt=""></button><input type="file" multiple hidden aria-label="选择图片或文档"><div><button type="button" class="cx-icon" data-voice aria-label="语音输入演示"><img src="product/assets/1264-30064-imgIconMic.svg" alt=""></button><button class="send" type="submit" aria-label="发送消息" disabled><img src="product/assets/1264-30064-imgIconSend.svg" width="18" height="18" alt=""></button></div></div></form></div>`;if(record.open){const link=document.createElement('button');link.className='action-text follow-question';link.textContent=record.action;link.onclick=record.open;panel.querySelector('.free-agent')?.append(link)}const form=panel.querySelector('form'),input=form.querySelector('textarea'),send=form.querySelector('.send');record.files??=[];record.composerForm=form;
 const sync=()=>{send.disabled=(!input.value.trim()&&!record.files.length)||record.files.some(f=>f.status!=='ready');form.classList.toggle('cx-expanded',!!input.value.trim()||!!record.files.length||form.contains(document.activeElement));input.style.height='auto';input.style.height=Math.min(144,Math.max(24,input.scrollHeight))+'px'};record.syncComposer=sync;
 input.oninput=()=>{record.draft=input.value;sync()};form.addEventListener('focusin',sync);form.addEventListener('focusout',()=>requestAnimationFrame(sync));
 form.querySelector('[data-attach]').onclick=()=>form.querySelector('input[type=file]').click();form.querySelector('input[type=file]').onchange=e=>{window.sharedComposer.addFiles(e.target.files,record);e.target.value=''};form.querySelector('[data-voice]').onclick=()=>window.sharedComposer.startVoice(form);
 input.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();window.sharedComposer.addFiles(e.clipboardData.files,record)}};
 form.ondragover=e=>{e.preventDefault();form.classList.add('cx-dragover')};form.ondragleave=()=>form.classList.remove('cx-dragover');form.ondrop=e=>{e.preventDefault();form.classList.remove('cx-dragover');window.sharedComposer.addFiles(e.dataTransfer.files,record)};
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}if(e.key==='Escape')input.blur()};
 form.onsubmit=e=>{e.preventDefault();if(send.disabled)return;record.messages.push(['user',[input.value.trim(),...record.files.map(f=>f.name)].filter(Boolean).join('\n')]);record.draft='';record.files=[];window.sharedComposer.cancelVoice();show(record);panel.querySelector('.free-history-scroll').scrollTo({top:999999,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});panel.querySelector('textarea').focus()};window.sharedComposer.updateAttachments(record);sync();}


 window.openWorkbenchRecord=record=>{current=record;setScene('chat')};
 document.querySelectorAll('#recent button').forEach(b=>b.onclick=()=>{current=records.find(r=>r.title===b.querySelector('span')?.textContent)||records[0];setScene('chat')});
 $('newChat').onclick=()=>{leave();baseScene('chat');document.querySelectorAll('#tasks .active').forEach(b=>b.classList.remove('active'));$('prompt').value='';$('prompt').dispatchEvent(new Event('input'));$('prompt').focus()};
 addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='portfolioPrompt')return;
  const text=String(e.data.text||'').trim().slice(0,500);if(!text)return;
  if(e.data.example===2){openThread('AI 全栈工程师');return}
  if(e.data.example===0||e.data.example===1){const source=records[e.data.example];current={title:source.title,messages:source.messages.map(m=>[...m])};current.messages[0]=['user',text]}
  else current={title:'招聘需求讨论',messages:[['user',text]]};
  setScene('chat');
 });
 if(flowRoute==='chat')show(current);
 const entry=new URLSearchParams(location.search);if(entry.has('draft')){const input=document.getElementById('prompt');if(input){input.value=entry.get('draft').slice(0,500);input.dispatchEvent(new Event('input',{bubbles:true}));}const url=new URL(location.href);url.searchParams.delete('draft');history.replaceState(history.state,'',url.pathname+url.search+url.hash);}if(entry.has('prompt')){const text=entry.get('prompt').slice(0,500),example=Number(entry.get('example'));if(example===2){openThread('AI 全栈工程师')}else{const source=records[example];current=source?{title:source.title,messages:source.messages.map(m=>[...m])}:{title:'招聘需求讨论',messages:[['user',text]]};current.messages[0]=['user',text];setScene('chat')}history.replaceState(history.state,'',location.pathname+location.hash)}
})();

