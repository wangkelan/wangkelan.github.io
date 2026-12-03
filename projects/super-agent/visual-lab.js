(() => {
 const demo=document.querySelector('.demo');
 const confirm=document.querySelector('#confirm-demo');
 const hint=document.querySelector('#confirm-hint');
 const note=document.querySelector('#record-note');
 const receipt=document.querySelector('#receipt-text');
 const phase=document.querySelector('#phase-label');
 const bars=[...document.querySelectorAll('.progress i')];
 let timer;
 confirm.addEventListener('click',()=>{
  if(confirm.disabled)return;
  confirm.disabled=true;
  demo.dataset.phase='committing';
  confirm.textContent='正在更新';hint.textContent='已确认操作';phase.textContent='确认操作';bars[1].classList.add('on');
  timer=setTimeout(()=>{
   demo.dataset.phase='done';confirm.textContent='已完成';hint.textContent='状态已同步';note.textContent='已更新到对应岗位';receipt.textContent='陈知行已加入「可以考虑」';phase.textContent='记录已更新';bars[2].classList.add('on');
  },matchMedia('(prefers-reduced-motion: reduce)').matches?0:420);
 });
 document.querySelector('#reset').addEventListener('click',()=>{
  clearTimeout(timer);demo.dataset.phase='ready';confirm.disabled=false;confirm.textContent='确认操作';hint.textContent='等待你的确认';note.textContent='确认之前，保留原状态';receipt.textContent='';phase.textContent='提出请求';bars.forEach((b,i)=>b.classList.toggle('on',i===0));
 });
})();
