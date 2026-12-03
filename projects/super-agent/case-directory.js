(()=>{
const chapters=[
 ['#project-overview','项目概览'],
 ['#design-premise','问题与背景'],
 ['#experience','岗位任务设计'],
 ['#candidate-reading','候选人判断'],
 ['#agent-response-rules','Agent 响应与执行'],
 ['#team-design','团队协作'],
 ['#attention-and-resume','招聘简报',true],
 ['#delivery-design','设计与落地'],
 ['#candidate-iteration','验收迭代',true],
 ['#outcome','结果与反思']
].map(([selector,label,child],i)=>{const target=document.querySelector(selector);if(!target)return null;if(!target.id)target.id='case-chapter-'+i;return {target,label,child};}).filter(Boolean);
if(!chapters.length)return;

const nav=document.createElement('nav');nav.className='case-directory';nav.setAttribute('aria-label','作品集章节导航');nav.hidden=true;
nav.innerHTML='<div class="directory-summary"><span class="directory-current"></span><div class="directory-meta"><span class="directory-progress"></span><button class="directory-toggle" type="button" aria-expanded="false" aria-controls="case-directory-panel">目录</button></div></div><div id="case-directory-panel" class="directory-panel" hidden><div class="directory-panel-head"><span>目录</span><button type="button" class="directory-close" aria-label="关闭章节目录">关闭</button></div><ol id="case-directory-links">'+chapters.map((c,i)=>'<li'+(c.child?' class="directory-child"':'')+'><a href="#'+c.target.id+'"><span class="directory-number" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span>'+c.label+'</a></li>').join('')+'</ol></div>';
document.body.append(nav);
const links=[...nav.querySelectorAll('a')],toggle=nav.querySelector('.directory-toggle'),panel=nav.querySelector('.directory-panel'),currentLabel=nav.querySelector('.directory-current'),progress=nav.querySelector('.directory-progress');
let current=-1,frame=0;
function close(restore=false){panel.hidden=true;nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');if(restore)toggle.focus({preventScroll:true});}
function open(){panel.hidden=false;nav.classList.add('is-open');toggle.setAttribute('aria-expanded','true');(links[Math.max(0,current)]||links[0]).focus({preventScroll:true});}
toggle.addEventListener('click',()=>panel.hidden?open():close(true));
nav.querySelector('.directory-close').addEventListener('click',()=>close(true));
links.forEach((a,i)=>a.addEventListener('click',()=>{close();const target=chapters[i].target,old=target.getAttribute('tabindex');target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.addEventListener('blur',()=>{if(old===null)target.removeAttribute('tabindex');else target.setAttribute('tabindex',old);},{once:true});}));
document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))close();});
nav.addEventListener('focusout',()=>queueMicrotask(()=>{if(!nav.contains(document.activeElement))close();}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();close(true);}});
panel.addEventListener('keydown',e=>{const i=links.indexOf(document.activeElement);if(i<0)return;let next;if(e.key==='ArrowDown')next=(i+1)%links.length;else if(e.key==='ArrowUp')next=(i+links.length-1)%links.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=links.length-1;else return;e.preventDefault();links[next].focus();});
// Chapter starts cross a reading line; a 24px dead band prevents boundary chatter.
function chooseChapter(tops,line,previous,atEnd){
 if(atEnd)return tops.length-1;
 let next=previous<0?0:previous;
 if(previous<0){tops.forEach((top,i)=>{if(top<=line)next=i;});return next;}
 while(next+1<tops.length&&tops[next+1]<=line-24)next++;
 while(next>0&&tops[next]>line+24)next--;
 return next;
}
function update(){
 frame=0;
 const tops=chapters.map(c=>c.target.getBoundingClientRect().top),line=Math.min(innerHeight*.28,220);
 const before=tops[0]>innerHeight*.65;
 if(before&&!nav.contains(document.activeElement)){close();nav.hidden=true;}else nav.hidden=false;
 nav.classList.toggle('is-quiet',tops[0]>line);
 const next=chooseChapter(tops,line,current,scrollY>0&&innerHeight+scrollY>=document.documentElement.scrollHeight-8);
 if(next!==current){current=next;currentLabel.textContent=chapters[current].label;progress.textContent=String(current+1).padStart(2,'0')+' / '+String(chapters.length).padStart(2,'0');progress.setAttribute('aria-label','第 '+(current+1)+' 章，共 '+chapters.length+' 章');links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
}
function queue(){if(!frame)frame=requestAnimationFrame(update);}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('load',queue);addEventListener('hashchange',queue);
const observer=new ResizeObserver(queue);const main=document.querySelector('main');if(main)observer.observe(main);chapters.forEach(c=>observer.observe(c.target));document.fonts?.ready.then(queue);update();
addEventListener('pagehide',()=>{observer.disconnect();cancelAnimationFrame(frame);},{once:true});
})();
