(()=>{
const title=document.querySelector('#case-title');if(!title)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const label=title.textContent;title.setAttribute('aria-label',label);
const letters=[];const colors=['#7c8b62','#657f8a','#a57f58'];
[...title.children].forEach(line=>{const text=line.textContent;line.textContent='';line.setAttribute('aria-hidden','true');[...text].forEach(char=>{const el=document.createElement('span');el.className='hero-letter';el.textContent=char;line.append(el);letters.push(el)})});
const active=new Map();let entered=false,lastHover=0;
function animateLetter(el,frames,options){active.get(el)?.cancel();const a=el.animate(frames,options);active.set(el,a);a.finished.then(()=>{if(active.get(el)===a)active.delete(el)}).catch(()=>{})}
function enter(){if(entered||reduced.matches)return;entered=true;const ink=getComputedStyle(title).color;letters.forEach((el,i)=>{const accent=!(i===0||el.textContent==='，');animateLetter(el,[{opacity:0,transform:'translateY(.17em)',color:ink},{opacity:1,transform:'translateY(-.035em)',color:accent?colors[i%3]:ink,offset:.48},{opacity:1,transform:'translateY(0)',color:ink}],{duration:650,delay:80+i*38,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'})})}
letters.forEach((el,i)=>el.addEventListener('pointerenter',e=>{if(e.pointerType==='touch'||reduced.matches||performance.now()-lastHover<140)return;lastHover=performance.now();const ink=getComputedStyle(title).color;[i-1,i,i+1].forEach((n,j)=>{const item=letters[n];if(!item||item.textContent==='，')return;animateLetter(item,[{transform:'translateY(0)',color:ink},{transform:`translateY(${j===1?'-.075':'-.025'}em)`,color:colors[i%3],offset:.35},{transform:'translateY(0)',color:ink}],{duration:700,delay:j*30,easing:'cubic-bezier(.22,.7,.25,1)'})})}));
function stop(){active.forEach(a=>a.cancel());active.clear()}
reduced.addEventListener('change',e=>{if(e.matches)stop()});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting)enter();else stop()})},{threshold:.65}).observe(title);
})();
