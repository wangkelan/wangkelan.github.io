// Reuse the existing evidence and controls; only separate the introduction from the sticky study.
(()=>{
 const study=document.querySelector('#legacy-title');
 const heading=study?.querySelector('.reading-heading');
 const track=study?.querySelector('.legacy-scroll-track');
 if(heading&&track)study.querySelector('.legacy-editorial')?.prepend(heading);
 const scene=study?.querySelector('.legacy-scene[data-scene="0"]');
 const source=study?.querySelector('.legacy-scene[data-scene="1"] .candidate-verdict');
 if(scene&&source){
  const excerpt=document.createElement('div');excerpt.className='legacy-evidence-excerpt';
  excerpt.setAttribute('aria-hidden','true');excerpt.inert=true;
  const identity=document.createElement('div');identity.className='excerpt-identity';
  identity.textContent=study.querySelector('.person-featured .person-main strong').textContent.trim();
  excerpt.append(identity,source.cloneNode(true));scene.append(excerpt);
 }
})();
