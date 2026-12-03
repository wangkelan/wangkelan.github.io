(() => {
 const section=document.querySelector('#attention-and-resume');
 const team=document.querySelector('#team-design');
 const product=document.querySelector('#product-introduction');
 if(!section||!team||!product)return;
 const heading=section.querySelector('.analysis-heading');
 heading.querySelector('h2').textContent='多个岗位的待办，在招聘简报中集中查看';
 heading.querySelector('p').textContent='在岗位里，团队共同推进一件事；同时跟进多个岗位时，招聘简报汇总新推荐与沟通安排，帮助用户找到下一件待办。';
 [...section.children].filter(node=>node!==heading).forEach(node=>node.remove());
 team.querySelector('.brief-rationale')?.remove();
 section.append(product);
 product.setAttribute('aria-label','招聘简报产品展示');
 product.removeAttribute('aria-labelledby');
 const boundary=team.querySelector('.team-boundary');
 (boundary||team.querySelector('.team-layout')).after(section);
})();
