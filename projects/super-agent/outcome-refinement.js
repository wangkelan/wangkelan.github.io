(() => {
 const root=document.querySelector('#outcome');if(!root)return;
 const body=root.querySelector('.outcome-body');
 const lead=body.querySelector('.outcome-lead').textContent;
 const source=[...body.querySelectorAll('.reflection-directions>section')];
 const titles=['外部沟通之后，岗位里的进展仍然可信吗？','操作确认真的能帮助用户发现理解偏差吗？','推荐理由足以支持下一步用人判断吗？'];
 const paragraphs=source.map(section=>[...section.querySelectorAll('p')].map(p=>p.textContent));
 root.classList.add('outcome-refined');
 root.innerHTML=`<div class="outcome-reading"><header class="outcome-heading"><span>落地与复盘</span><h2>从评估候选人，<br>走向协同推进招聘</h2></header><div class="outcome-summary"><p>${lead}</p><p>验收时，我不仅检查一次操作是否成功，也检查用户能否自然继续下一步。</p></div><div class="outcome-questions"><h3>待验证的设计问题</h3>${paragraphs.map((ps,i)=>`<article class="reflection-item${i===0?' is-open':''}"><h4><button type="button" id="reflection-trigger-${i}" aria-expanded="${i===0}" aria-controls="reflection-panel-${i}"><span>${titles[i]}</span><i aria-hidden="true"></i></button></h4><div class="reflection-panel" id="reflection-panel-${i}" role="region" aria-labelledby="reflection-trigger-${i}" ${i===0?'':'inert aria-hidden="true"'}><div class="reflection-clip"><div class="reflection-text">${ps.map((p,j)=>`<p${j?' class="reflection-method"':''}>${p}</p>`).join('')}</div></div></div></article>`).join('')}</div></div>`;
 // Keep the longer validation boundary readable without removing its qualifications.
 const second=root.querySelectorAll('.reflection-method')[1];
 if(second){const s=second.textContent;const at=s.indexOf('现有演示');if(at>0){second.textContent=s.slice(0,at);const p=document.createElement('p');p.className='reflection-method';p.textContent=s.slice(at);second.after(p);}}
 root.querySelectorAll('.reflection-item button').forEach(button=>button.addEventListener('click',()=>{
  const open=button.getAttribute('aria-expanded')!=='true';
  const panel=document.getElementById(button.getAttribute('aria-controls'));
  button.setAttribute('aria-expanded',String(open));button.closest('.reflection-item').classList.toggle('is-open',open);
  panel.inert=!open;panel.setAttribute('aria-hidden',String(!open));
 }));
 const finale=document.querySelector('#outcome + .case-finale');
 if(finale&&!finale.querySelector('.closing-illustration')){
  const art=document.createElement('img');art.className='closing-illustration';art.src='assets/closing-collaboration.png';art.alt='';art.width=1536;art.height=1024;art.loading='lazy';art.setAttribute('aria-hidden','true');finale.prepend(art);
 }
 window.dispatchEvent(new Event('resize'));
})();


