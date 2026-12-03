(()=>{
 const hero=document.querySelector('.case-opening'),form=document.querySelector('.hero-composer'),input=document.querySelector('#hero-input'),hint=document.querySelector('.hero-prompt'),send=form.querySelector('button'),examples=[...document.querySelectorAll('[data-prompt]')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let busy=false,timer,phrase=0,char=0,erasing=false;
 function typing(){clearTimeout(timer);if(!input.value)hint.textContent='描述你想推进的招聘需求…'}
 function sync(){form.classList.toggle("has-draft",!!input.value.trim());hint.hidden=!!input.value;send.disabled=busy||!input.value.trim();input.style.height='96px';input.style.height=Math.min(160,Math.max(96,input.scrollHeight))+'px'}
 input.addEventListener('focus',()=>{clearTimeout(timer);hint.textContent='说说你想推进的招聘需求';});input.addEventListener('blur',()=>{if(!input.value){char=0;erasing=false;typing()}});input.addEventListener('input',sync);document.addEventListener('visibilitychange',()=>{clearTimeout(timer);if(!document.hidden)typing()});
 examples.forEach(b=>b.onclick=()=>{input.value=b.dataset.prompt;input.focus();sync()});input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
 form.addEventListener('submit',e=>{e.preventDefault();const text=input.value.trim();if(!text||busy)return;busy=true;send.disabled=true;setTimeout(()=>{busy=false;send.disabled=!input.value.trim()},900);const example=examples.findIndex(b=>b.dataset.prompt===text);window.enterProduct('product/index.html?entry=cover&prompt='+encodeURIComponent(text)+'&example='+example);});
 sync();typing();
})();
