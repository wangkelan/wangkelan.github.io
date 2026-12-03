(() => {
  'use strict';
  const original = document.querySelector('#agent-working-model');
  const section = document.querySelector('#prototype-as-product-work');
  if (!original || !section) return;
  const evidence = document.createElement('details');
  evidence.innerHTML = '<summary>深入看：从单次评估到持续招聘的产品取舍</summary>' + original.innerHTML.replace(/<header[\s\S]*?<\/header>/, '');
  original.remove();
  section.querySelector('h2').textContent = '让一次反馈，帮助下一轮判断';
  section.querySelector('.analysis-heading p').textContent = '设计思路：保留反馈，先澄清，再决定下一轮重点看什么。';
  const figure = document.createElement('figure');
  figure.className = 'feedback-workspace';
  figure.dataset.confirmed = 'true';
  figure.setAttribute('aria-label', '岗位工作空间：用户澄清并确认后，更新内部关注方向');
  figure.innerHTML = `
    <div class="fw-window">
      <div class="fw-top"><div><span class="fw-breadcrumb">招聘任务 / 岗位工作空间</span><strong>候选人推荐与讨论</strong></div><div class="fw-members" aria-label="用人方与招聘助理"><span class="fw-human-avatar"></span><img src="product/assets/flow-imgAvatar.svg" alt="招聘助理"></div></div>
      <div class="fw-body">
        <div class="fw-conversation">
          <div class="fw-message fw-agent">
            <div class="fw-author"><img src="product/assets/flow-imgAvatar.svg" alt="">招聘助理</div>
            <div class="fw-candidate candidate-card">
              <div class="candidate-head"><strong class="candidate-name">候选人 A</strong><span class="fw-secondary">本轮推荐</span></div>
              <div class="candidate-point"><img src="product/assets/flow-imgIconIQuote.svg" alt=""><div><span>行业匹配</span><p>相关行业背景，待用人方评估</p></div></div>
              <div class="candidate-point"><img src="product/assets/flow-imgIconIAlert.svg" alt=""><div><span>待核实</span><p>实际管理范围与求职意愿</p></div></div>
            </div>
          </div>
          <div class="fw-message fw-user">
            <div class="fw-author"><span class="fw-human-avatar"></span>用人方</div>
            <div class="fw-bubble"><div class="fw-quote"><img src="product/assets/flow-imgIconIQuote.svg" alt="">候选人 A</div><p>行业合适，管理经验还不够。</p></div>
          </div>
          <div class="fw-message fw-agent fw-clarify">
            <div class="fw-author"><img src="product/assets/flow-imgAvatar.svg" alt="">招聘助理</div>
            <p>管理经验是这个岗位的必要条件吗？</p>
            <p class="fw-secondary">还是先作为下一轮重点关注的方向？</p>
          </div>
          <div class="fw-message fw-user fw-confirmation">
            <div class="fw-author"><span class="fw-human-avatar"></span>用人方</div>
            <div class="fw-bubble"><p>先重点看相关行业的团队管理经验，<br class="fw-desktop-break">不作为硬性淘汰条件。</p></div>
          </div>
          <div class="fw-receipt"><img src="product/assets/flow-imgIconICheck.svg" alt=""><span>已更新本轮关注方向</span></div>
          <div class="fw-composer" aria-label="对话输入区示意"><span>继续讨论这个岗位…</span><img src="product/assets/imgIconSend.svg" alt=""></div>
        </div>
        <aside class="fw-context" aria-label="当前岗位上下文">
          <div class="fw-context-inner">
            <div class="fw-context-title">岗位上下文</div>
            <div class="fw-jd"><div class="fw-context-label">公开 JD<span>已发布</span></div><strong>原有岗位要求</strong><p>保持不变</p></div>
            <div class="fw-focus"><div class="fw-context-label">本轮关注方向<span>仅岗位内部</span></div><div class="fw-focus-value"><div class="fw-before">等待澄清反馈</div><div class="fw-after"><strong>相关行业的<br>团队管理经验</strong><div class="fw-confirmed"><img src="product/assets/flow-imgIconICheck.svg" alt="">用人方已确认</div></div></div><p>用于下一轮重点核实，<br>不作为硬性淘汰条件。</p></div>
            <div class="fw-verification"><div class="fw-context-label">候选人 A · 待核实</div><div>实际管理范围<span>待核实</span></div><div>求职意愿<span>待核实</span></div></div>
          </div>
        </aside>
      </div>
    </div>
    <figcaption>反馈澄清与内部关注方向的设计示意；不代表该机制已完整上线。</figcaption>`;
  section.querySelector('.analysis-heading').after(figure);
  const reading=section.querySelector(':scope > .analysis-reading');
  if(reading){const fold=document.createElement('details');fold.innerHTML='<summary>原型如何帮助推敲产品规则</summary>';reading.before(fold);fold.append(reading);}
  section.append(evidence);

  // The static poster is complete. Scrolling only reveals the confirmed update.
  const before = figure.querySelector('.fw-before');
  const after = figure.querySelector('.fw-after');
  const receipt = figure.querySelector('.fw-receipt');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const setConfirmed = (confirmed) => {
    figure.dataset.confirmed = String(confirmed);
    before.setAttribute('aria-hidden', String(confirmed));
    after.setAttribute('aria-hidden', String(!confirmed));
    receipt.setAttribute('aria-hidden', String(!confirmed));
  };
  setConfirmed(true);
  if ('IntersectionObserver' in window && !motion.matches) {
    setConfirmed(false);
    const observer = new IntersectionObserver((entries) => {
      if (entries.some(entry => entry.isIntersecting)) {
        setConfirmed(true);
        observer.disconnect();
      }
    }, { threshold: 0.8, rootMargin: '0px 0px -12% 0px' });
    observer.observe(figure.querySelector('.fw-confirmation'));
    motion.addEventListener('change', (event) => {
      if (event.matches) { setConfirmed(true); observer.disconnect(); }
    }, { once: true });
  }


})();
