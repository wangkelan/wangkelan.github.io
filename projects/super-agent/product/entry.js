(()=>{
 const query=new URLSearchParams(location.search),root=document.documentElement;
 if(window.parent!==window)return;
 const entering=query.get('entry')==='cover'||query.get('transition')==='curtain';
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(entering)root.classList.add('experience-entry');
 let veil,finished=false;const finish=()=>{if(finished)return;finished=true;veil?.remove();root.classList.remove('experience-entry','experience-revealing');document.querySelectorAll('.scene-enter').forEach(e=>e.classList.remove('scene-enter'));const url=new URL(location.href);url.searchParams.delete('entry');url.searchParams.delete('transition');history.replaceState(null,'',url.pathname+url.search+url.hash);};
 const watchdog=entering?setTimeout(finish,5500):null;
 document.addEventListener('DOMContentLoaded',async()=>{
  const back=document.createElement('a');back.className='experience-back';back.textContent='← 返回作品集';back.href='../#project-overview';
  let origin;try{origin=JSON.parse(sessionStorage.getItem('portfolio-origin'));if(origin&&origin.path.startsWith('/')&&!origin.path.startsWith('//'))back.href=origin.path;else origin=null;}catch{}
  back.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;if(origin){try{sessionStorage.setItem('portfolio-return-position',JSON.stringify(origin));}catch{}}});document.body.append(back);
  if(!entering||finished)return;
  veil=document.createElement('div');veil.className='entry-curtain is-covered';veil.setAttribute('aria-hidden','true');veil.innerHTML='<i style="--column:0"></i><i style="--column:1"></i><i style="--column:2"></i><i style="--column:3"></i><span class="entry-curtain-label">进入产品体验</span>';document.body.append(veil);
  const frames=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const visibleImages=[...document.images].filter(im=>{const r=im.getBoundingClientRect();return r.width&&r.height&&r.top<innerHeight&&r.bottom>0;});
  await Promise.race([Promise.all([document.fonts.ready,...visibleImages.map(im=>im.decode().catch(()=>{}))]),new Promise(r=>setTimeout(r,1800))]);await frames();
  if(finished)return;root.classList.add('experience-revealing');
  if(!reduced){veil.querySelector('.entry-curtain-label').animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'});await new Promise(r=>setTimeout(r,120));await Promise.all([...veil.querySelectorAll('i')].map((el,i)=>el.animate([{transform:'translateY(0)'},{transform:'translateY(-101%)'}],{duration:480,delay:i*55,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'}).finished.catch(()=>{})));}
  clearTimeout(watchdog);finish();
 },{once:true});
 window.addEventListener('pageshow',e=>{if(e.persisted)finish();});
})();
