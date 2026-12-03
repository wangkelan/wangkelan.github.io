(()=>{
let busy=false,curtain=null;const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const unlock=()=>{busy=false;curtain?.remove();curtain=null;document.querySelectorAll('[data-entry-inert]').forEach(e=>{e.inert=false;e.removeAttribute('data-entry-inert')});};
window.addEventListener('pageshow',()=>{unlock();try{const restore=JSON.parse(sessionStorage.getItem('portfolio-return-position'));if(restore&&restore.path===location.pathname+location.search+location.hash){sessionStorage.removeItem('portfolio-return-position');requestAnimationFrame(()=>window.scrollTo({top:restore.y,behavior:'instant'}));}}catch{}});
window.enterProduct=async href=>{
 if(busy)return;busy=true;const url=new URL(href,location.href);url.searchParams.set('entry','cover');url.searchParams.set('transition','curtain');url.hash='';url.searchParams.set('view','brief');if(url.searchParams.has('prompt'))url.searchParams.set('draft',url.searchParams.get('prompt'));url.searchParams.delete('prompt');url.searchParams.delete('example');
 try{sessionStorage.setItem('portfolio-origin',JSON.stringify({path:location.pathname+location.search+location.hash,y:scrollY}));}catch{}
 if(reduced.matches){location.assign(url.href);return;}
 curtain=document.createElement('div');curtain.className='entry-curtain';curtain.setAttribute('aria-hidden','true');curtain.innerHTML='<i style="--column:0"></i><i style="--column:1"></i><i style="--column:2"></i><i style="--column:3"></i><span class="entry-curtain-label">进入产品体验</span>';document.body.append(curtain);
 // Inert leaves the document and its scrollbar geometry intact.
 document.querySelectorAll('body>header,body>main').forEach(e=>{if(!e.inert){e.inert=true;e.dataset.entryInert='';}});
 curtain.addEventListener('wheel',e=>e.preventDefault(),{passive:false});
 try{await Promise.all([...curtain.querySelectorAll('i')].map((el,i)=>el.animate([{transform:'translateY(-101%)'},{transform:'translateY(0)'}],{duration:430,delay:i*55,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'}).finished));curtain.classList.add('is-covered');await new Promise(r=>setTimeout(r,120));location.assign(url.href);}catch{unlock();location.assign(url.href);}
};
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const url=new URL(a.href,location.href);if(url.origin!==location.origin||!url.pathname.endsWith('/product/index.html'))return;e.preventDefault();window.enterProduct(url.href);});
})();
