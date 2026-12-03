(()=>{
const anchor=document.querySelector('.case-reading-index')||document.querySelector('#project-overview');if(!anchor)return;
const section=document.createElement('section');section.className='landscape-intro';section.id='product-introduction';section.setAttribute('aria-labelledby','landscape-title');
section.innerHTML=`<div class="landscape-intro-heading"><h2 id="landscape-title">每一次招聘，都有清晰的下一步</h2><p>新推荐、待确认与沟通安排<br>在招聘简报中，找到今天需要推进的事</p></div><figure><div class="landscape-intro-art"><div class="landscape-intro-window" inert><iframe src="product/index.html?view=brief" loading="lazy" title="招聘简报首页展示" tabindex="-1"></iframe></div></div><figcaption><a class="landscape-intro-entry" href="product/index.html?view=brief">去体验产品</a></figcaption></figure>`;
anchor.before(section);
const box=section.querySelector('.landscape-intro-window'),frame=box.querySelector('iframe');new ResizeObserver(()=>{const compact=box.clientWidth<600;const width=compact?390:1200;frame.style.width=width+'px';frame.style.height=(compact?1320:780)+'px';frame.style.transform=`scale(${box.clientWidth/width})`}).observe(box);
// Reflow the existing product only inside the portfolio preview on narrow screens.
frame.addEventListener('load',()=>{
 const doc=frame.contentDocument;if(!doc||doc.querySelector('#portfolio-brief-compact'))return;
 const style=doc.createElement('style');style.id='portfolio-brief-compact';
 style.textContent='@media(max-width:600px){html,body{min-width:0!important;width:100%!important;overflow:hidden!important}.rail,.sidebar{display:none!important}.main{margin:0!important;left:0!important;width:100%!important;min-width:0!important;padding:0!important}.content{width:100%!important;max-width:none!important;min-width:0!important;padding:24px 18px!important;margin:0!important}.columns{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:28px!important}.column-header{flex-wrap:wrap!important;gap:6px!important}.date{display:none!important}.composer,.chat-input,.floating-input{display:none!important}}';
 doc.head.append(style);
});
section.querySelector('.landscape-intro-entry').addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!window.enterProduct)return;e.preventDefault();window.enterProduct(e.currentTarget.href)});
document.querySelectorAll('.hero-case-link,.hero-scroll').forEach(link=>link.href='#product-introduction');
})();
