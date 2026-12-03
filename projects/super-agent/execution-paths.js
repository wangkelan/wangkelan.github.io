(() => {
// Keep existing deep links at the consolidated confirmation scene.
const chapter=document.querySelector('#action-design');
const scene=document.querySelector('#agent-response-rules .ra-execute');
if(!chapter||!scene)return;
chapter.remove();
const anchor=document.createElement('span');
anchor.id='action-design';anchor.className='response-legacy-anchor';
anchor.setAttribute('aria-hidden','true');
const detailAnchor=document.createElement('span');
detailAnchor.id='execution-paths';detailAnchor.className='response-legacy-anchor';
scene.querySelector('header').prepend(anchor,detailAnchor);
const heading=[...document.querySelectorAll('#outcome h4')].find(n=>n.textContent.includes('确认卡片是否'));
if(heading){const entry=heading.parentElement;const check=entry.querySelector('.reflection-check');const text='我会观察核对、修改与取消操作，检查用户是否把修改草稿误认为正式发布，能否发现人选或目标状态的理解偏差，以及频繁确认是否造成负担。信息缺失、权限变化、执行失败和重复提交等异常，还需结合最终实现逐项验收。确认步骤是否有效，要先验证，再决定哪些低风险操作可以减少打断。';if(check)check.textContent=text;else {const p=document.createElement('p');p.className='reflection-check';p.textContent=text;entry.append(p);}}
})();
