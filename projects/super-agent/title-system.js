(() => {
 const main=document.querySelector('main');if(!main)return;
 if(!main.id)main.id='portfolio-main';
 const levels={
  chapter:'#overview-title,#legacy-pv-title,#shift-title,#task-story-title,#candidate-reading>.chapter-opening h2,#agent-response-rules-title,#team-design>.chapter-opening h2,#recruitment-continuity>.cv-heading h2,#delivery-design>.contribution-heading h2,#ie-title,#ie-change-title,#outcome .outcome-heading h2',
  section:'#legacy-title .reading-heading h2,#handoff-title,#problem-synthesis-title,#task-entry-rules-title,#attention-and-resume-title,.ra-explore>header>h3,.ra-read>header>h3,.ra-execute>header>h3,#recruitment-continuity .cv-intro h3,#recruitment-continuity .cv-story-copy h3,#ie-rhythms-title,#outcome .outcome-questions>h3',
  detail:'#legacy-title .legacy-story-note h3,#candidate-reading .decision-reading h3,#candidate-reading .candidate-note-columns h3,#delivery-design .contribution-path h3,#candidate-iteration .ie-rhythm-copy h3',
  feature:'#legacy-product-intro .lp-copy h3',
  transition:'#design-question-title'
 };
 Object.entries(levels).forEach(([level,selector])=>main.querySelectorAll(selector).forEach(h=>{
  h.dataset.caseHeading=level;h.classList.add('case-title',`case-title--${level}`);
 }));
 // Keep short Chinese words together without freezing the entire line width.
 const terms=['候选人','招聘','信息','岗位','协同','判断','沟通','下一步','设计问题'];
 main.querySelectorAll('.case-title').forEach(h=>{
  const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);const nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{
   if(node.parentElement.closest('.handoff-title-prefix,button'))return;
   const parts=node.textContent.split(new RegExp(`(${terms.join('|')})`,'g'));
   if(parts.length<2)return;
   const fragment=document.createDocumentFragment();
   parts.forEach(part=>{if(terms.includes(part)){const span=document.createElement('span');span.className='case-title-word';span.textContent=part;fragment.append(span);}else fragment.append(document.createTextNode(part));});
   node.replaceWith(fragment);
  });
 });
 window.dispatchEvent(new Event('resize'));
})();
