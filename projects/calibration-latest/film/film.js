'use strict';
(() => {
  const player = document.querySelector('.player');
  const screen = player.querySelector('.screen');
  const seek = document.getElementById('seek');
  const toggle = document.getElementById('toggle');
  const replay = document.getElementById('replay');
  const expand = document.getElementById('expand');
  const clock = document.getElementById('clock');
  const samples = [
    {name:'沈嘉言', role:'后端技术负责人', verdict:'不合适',
      preview:'企业应用 · 约 2,600 名用户',
      facts:[['企业应用','已上线，约 2,600 名用户'],['本人负责','接入模型和业务工具，做权限校验与监控']],
      reason:'能确认产品有人用。简历里还看不到他亲自写过哪段 Agent 逻辑。'},
    {name:'许致远', role:'高级后端工程师', verdict:'可能合适',
      preview:'企业 Agent 平台',
      facts:[['核心模块','工具调用、状态持久化与失败重放'],['交付分工','架构负责人定服务拆分，与 SRE 协作发布']],
      reason:'做过核心模块，可以再聊。服务拆分时他做了哪些决策？上线后哪部分归他管？'},
    {name:'周奕川', role:'全栈工程师', verdict:'不合适',
      preview:'招聘 RAG · 约 300 名业务用户',
      facts:[['公司项目','招聘 RAG 问答，约 300 名业务用户'],['个人项目','用 LangGraph 做多步工具调用和失败重试']],
      reason:'300 人用的是招聘问答。能证明他做过 Agent 编排的，是另一个个人项目。'}
  ];
  const list = document.querySelector('.sample-list');
  const excerpts = document.querySelector('.excerpts');
  const reasons = document.querySelector('.reasons');
  for (const sample of samples) {
    const row = document.createElement('li');
    row.className = 'sample-row';
    row.innerHTML = `<span class="sample-name">${sample.name}</span><span class="role">${sample.role}</span>
      <span class="preview-fact">${sample.preview}</span><span class="saved"><i></i>${sample.verdict}</span>`;
    list.append(row);
    const excerpt = document.createElement('article');
    excerpt.className = 'excerpt';
    excerpt.innerHTML = `<h2>${sample.name}</h2>${sample.facts.map(([label, value]) =>
      `<div class="fact"><small>${label}</small><strong>${value}</strong></div>`).join('')}`;
    excerpts.append(excerpt);
    const reason = document.createElement('p');
    reason.textContent = sample.reason;
    reasons.append(reason);
  }
  const duration = 15000;
  const ease = 'cubic-bezier(.38,0,.18,1)';
  const soft = 'cubic-bezier(.22,.62,.24,1)';
  const tracks = [];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let intent = !still.matches;
  let visible = false;
  let ready = false;
  let scrubbing = false;
  let time = 0;
  let raf = 0;
  let started = 0;
  let shownSecond = -1;
  const at = (ms, props, easing = ease) => ({offset: ms / duration, ...props, easing});
  function track(selector, frames) {
    const item = typeof selector === 'string' ? document.querySelector(selector) : selector;
    const keys = frames.slice();
    if (keys[0].offset > 0) keys.unshift({...keys[0],offset:0});
    if (keys.at(-1).offset < 1) keys.push({...keys.at(-1),offset:1});
    const animation = item.animate(keys,{duration,fill:'both'});
    animation.pause();
    animation.currentTime = 0;
    tracks.push(animation);
  }
  function fade(selector, points) {
    track(selector, points.map(([ms,opacity]) => at(ms,{opacity})));
  }
  const beats = [
    {open: 1810, decide: 3220, leave: 5010},
    {open: 5040, decide: 6550, leave: 8580},
    {open: 8610, decide: 10150, leave: 12500}
  ];
  const rows = [...list.children];
  const choices = [...document.querySelectorAll('.choices span')];

  // The incoming list is also the index of the reader and the final decision record.
  track('.workspace', [at(1480,{width:'var(--closed-width)'}),at(2440,{width:'var(--open-width)'})]);
  track('.queue', [at(1480,{width:'100%'}),at(2440,{width:'var(--queue-width)'})]);
  fade('.reading', [[1970,0],[2450,1],[12360,1],[12900,0]]);
  fade('.conclusion', [[12820,0],[13580,1]]);
  fade('.judgment', [[2480,0],[2910,1]]);
  rows.forEach((row, i) => {
    const {open, decide, leave} = beats[i];
    const entry = 100 + i*140;
    track(row, [at(entry,{opacity:i === 0 ? 1 : .7,transform:'translateX(5px)'}),
      at(entry+450,{opacity:1,transform:'translateX(0)'},soft)]);
    track(row, [at(open,{backgroundColor:'rgba(240,241,237,0)'}),
      at(open+290,{backgroundColor:'#f0f1ed'}),at(leave-100,{backgroundColor:'#f0f1ed'}),
      at(leave+210,{backgroundColor:'rgba(240,241,237,0)'})]);
    fade(row.querySelector('.preview-fact'), [[1420,1],[1760,0]]);
    fade(row.querySelector('.saved'), [[decide+200,0],[decide+500,1]]);
    const enter = i === 0 ? 2060 : open;
    track(excerpts.children[i], [at(enter,{opacity:0,clipPath:'inset(0 0 13% 0)'}),
      at(enter+410,{opacity:1,clipPath:'inset(0 0 0% 0)'}),
      at(leave-250,{opacity:1,clipPath:'inset(0 0 0% 0)'}),
      at(leave,{opacity:0,clipPath:'inset(0 0 0% 0)'})]);
    fade(reasons.children[i], [[decide+100,0],[decide+420,1],[leave-240,1],[leave,0]]);
  });
  const plain = {backgroundColor:'rgba(232,237,224,0)',color:'#62655e',boxShadow:'inset 0 0 0 1px transparent'};
  const picked = {backgroundColor:'#e8ede0',color:'#2c3028',boxShadow:'inset 0 0 0 1px #b6c1a5'};
  for (const choice of choices) {
    const frames = [at(0,plain)];
    samples.forEach((sample,i) => {
      if (choice.textContent !== sample.verdict) return;
      const {decide, leave} = beats[i];
      frames.push(at(decide,plain),at(decide+210,picked),at(leave-220,picked),at(leave,plain));
    });
    track(choice,frames);
  }
  function draw(ms) {
    time = Math.min(duration,Math.max(0,ms));
    for (const animation of tracks) animation.currentTime = time;
    rows.forEach((row,i) => row.toggleAttribute('data-recorded',time >= beats[i].decide + 300));
    seek.value = time / 1000;
    seek.style.setProperty('--played',time / duration * 100 + '%');
    const second = Math.floor(time / 1000);
    if (second !== shownSecond) {
      clock.value = '0:' + String(second).padStart(2,'0') + ' / 0:15';
      seek.setAttribute('aria-valuetext',second + ' 秒，共 15 秒');
      shownSecond = second;
    }
  }
  function tick(now) {
    draw(now - started);
    if (time >= duration) { raf = 0; intent = false; sync(); return; }
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    const play = intent && visible && ready && !document.hidden && !scrubbing && time < duration;
    if (play && !raf) { started = performance.now() - time; raf = requestAnimationFrame(tick); }
    if (!play && raf) { cancelAnimationFrame(raf); raf = 0; }
    player.toggleAttribute('data-playing',Boolean(play));
    toggle.setAttribute('aria-label',play ? '暂停短片' : time >= duration ? '重播短片' : '播放短片');
    toggle.title = toggle.getAttribute('aria-label');
  }
  function playPause() {
    if (time >= duration) { draw(0); intent = true; }
    else intent = !raf;
    sync();
  }
  toggle.addEventListener('click',playPause);
  replay.addEventListener('click',() => { draw(0); started = performance.now(); intent = true; sync(); });
  seek.addEventListener('pointerdown',()=>{scrubbing = true; sync();});
  window.addEventListener('pointerup',()=>{scrubbing = false;sync();});
  window.addEventListener('pointercancel',()=>{scrubbing = false;sync();});
  seek.addEventListener('input',()=>{draw(Number(seek.value)*1000); started = performance.now() - time; sync();});
  expand.hidden = !document.fullscreenEnabled;
  if (expand.hidden) expand.style.display = 'none';
  expand.addEventListener('click',async ()=>{
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await player.requestFullscreen(); }
    catch { expand.blur(); }
  });
  document.addEventListener('fullscreenchange',()=>{
    const label = document.fullscreenElement ? '退出全屏' : '全屏观看';
    expand.setAttribute('aria-label',label); expand.title=label;
  });
  new IntersectionObserver(([entry])=>{visible = entry.intersectionRatio >= .72; sync();},
    {threshold:[0,.72,1]}).observe(screen);
  document.addEventListener('visibilitychange',sync);
  still.addEventListener('change',()=>{intent = !still.matches && time < duration;sync();});
  draw(0); sync();
  Promise.all([...document.images].map(img=>img.decode().catch(()=>{}))).then(()=>{ready=true;sync();});
})();
