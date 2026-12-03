(() => {
 const chapters=[...document.querySelectorAll('#experience,#task-entry-rules,#candidate-reading,#agent-response-rules,#action-design,#team-design,#delivery-design,#candidate-iteration,#outcome,.case-finale')];
 const align=()=>{const width=document.documentElement.clientWidth;chapters.forEach(el=>{el.style.setProperty('--chapter-left',`${-el.getBoundingClientRect().left}px`);el.style.setProperty('--chapter-width',`${width}px`);});};
 align();window.addEventListener('resize',align,{passive:true});
})();

