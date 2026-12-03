import { productRequest } from "./product-request.js"
import { calibrationApi } from "./calibration-api.js"
import { openProductQuestion } from "./product-questions.js"
import { sourcingSummary } from "./sourcing-summary.js"

const host=document.getElementById("local-flow")
const flow=host.attachShadow({mode:"open"})
flow.append(document.getElementById("flow-template").content.cloneNode(true))
const el = id => flow.getElementById(id)
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))
const lines = s => s.split(/\r?\n/).map(x => x.trim()).filter(Boolean)
const button = (act, label, attrs="") => `<button data-act="${act}" ${attrs}>${esc(label)}</button>`
const list = items => "<ul>" + items.map(x => "<li>" + esc(x) + "</li>").join("") + "</ul>"
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>'
const documentIcon = '<img src="product/assets/1214-4557-imgIconDocument.svg" width="15" height="17" alt="">'
const agent = '<div class="assistant agent-label"><img src="product/assets/flow-imgAvatar.svg" alt="" width="24" height="24"><span>xMatrix</span></div>' 
const url = new URL(location.href)
const entryDraft = new URLSearchParams(url.hash.slice(1)).get("preference")
const entry = !url.searchParams.has("session") && ["review","draft"].includes(url.searchParams.get("entry"))
  ? url.searchParams.get("entry") : null
if(location.pathname.startsWith("/projects/super-agent/product/") && window===window.top){
  const fromCase=url.searchParams.get("from")==="calibration" || entry==="review" || entry==="draft"
  if(fromCase)sessionStorage.setItem("xmatrix.portfolio.origin","calibration")
  else if(url.searchParams.get("view")==="brief" || url.searchParams.get("entry")==="cover")sessionStorage.removeItem("xmatrix.portfolio.origin")
  function setReturnLink(){
    const back=document.querySelector(".experience-back")
    if(back && sessionStorage.getItem("xmatrix.portfolio.origin")==="calibration"){
      back.href="http://127.0.0.1:8771/"
      back.textContent="← 返回案例"
    }
  }
  setReturnLink()
  document.addEventListener("DOMContentLoaded",setReturnLink,{once:true})
}
function draftEntrySession() {
  const key = "xmatrix.case.thread.draft"
  const preference = (entryDraft || "").trim()
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "null")
    if (saved?.preference === preference && /^[0-9a-f-]{36}$/i.test(saved.id)) return saved.id
    const id = crypto.randomUUID()
    sessionStorage.setItem(key,JSON.stringify({id,preference}))
    return id
  } catch { return crypto.randomUUID() }
}
const reviewStorageKey = "xmatrix.case.thread.review"
function resolveReviewId(threads, requestedId) {
  const reviews = threads.filter(row => row.case_review)
  let savedId
  try { savedId = JSON.parse(localStorage.getItem(reviewStorageKey) || "null")?.id } catch {}
  return reviews.find(row => row.id === requestedId)?.id
    || reviews.find(row => row.id === savedId)?.id
    || reviews.find(row => row.phase === "reviewing")?.id
    || reviews[0]?.id
}
const restoring=url.searchParams.has("session")
let id, api
let state, config, draft, group = 0, current = null
const judgmentDrafts = new Map()
let timer, busy = false, conflict = false, write = Promise.resolve()
const directions = () => config.directions.filter(s => lines(draft).includes(s))
const label = s => s.split("：")[0]
const fieldNames = {title:"职位名称",company:"公司名称",city:"工作城市",address:"办公地址",salary:"薪资范围",kind:"职位类型",experience:"工作经验",education:"学历",count:"招聘人数",description:"JD 正文"}
const example = "我想在成都招一名自动化测试工程师，12K–18K·13薪，全职，3–5年经验，本科。负责接口回归、UI 自动化和性能压测，需要熟悉 pytest、Selenium、JMeter。"
function jobForm(job) {
  const options={kind:["全职","兼职","实习"],experience:["经验不限","1年以下","1–3年","3–5年","5–10年","10年以上"],education:["不限","初中","高中","中专","大专","本科","硕士","博士"]}
  function field(key,title=fieldNames[key],type="text",placeholder="") {
    const value=job[key]||""
    const control=options[key] ? '<select name="'+key+'">'+[...new Set([value,...options[key]])].map(x=>'<option value="'+esc(x)+'">'+esc(x||"请选择")+'</option>').join("")+'</select>'
      : '<input name="'+key+'" type="'+type+'" value="'+esc(value)+'" maxlength="180" placeholder="'+esc(placeholder)+'">'
    return '<label>'+esc(title)+control+'</label>'
  }
  const toolbar=[["bold","B","粗体"],["italic","I","斜体"],["bullet","•","无序列表"],["number","1.","有序列表"],["quote","❝","引用"]].map(([fmt,mark,name])=>
    '<button type="button" data-fmt="'+fmt+'" aria-label="'+name+'" title="'+name+'">'+mark+'</button>').join("")
  const pay=(job.salary||"").match(/^(\d+(?:\.\d+)?)\s*(K?)\s*[–—至~-]\s*(\d+(?:\.\d+)?)\s*(K?)(?:\s*[·×]\s*(\d+)\s*薪)?$/i)
  let salaryField=field("salary","薪资范围")
  if(pay || !job.salary){
    const scale=pay && (pay[2]||pay[4])?1000:1
    const amount=(i,name)=>'<input type="number" min="0" step="any" data-pay="'+i+'" aria-label="'+name+'" placeholder="'+name+'" value="'+(pay?Number(pay[i])*scale:"")+'">'
    salaryField='<label>薪资范围（元/月）</label><div class="job-row three pay-row">'+amount(1,"最低月薪")+amount(3,"最高月薪")+
      '<select aria-label="薪数" data-pay="5">'+[...new Set([pay?.[5]||"12","12","13","14","15","16"])].map(n=>'<option value="'+n+'">'+n+' 薪</option>').join("")+'</select>'+
      '<input type="hidden" name="salary" value="'+esc(job.salary||"")+'"></div>'
  }
  return '<section class="jd-writing"><h3>职位描述</h3><div class="jd-editor"><div class="format-tools">'+toolbar+
    '</div><textarea name="description" aria-label="职位描述" maxlength="12000">'+esc(job.description)+'</textarea></div></section>'+
    '<section class="jd-meta"><h3>岗位信息</h3><div class="job-row">'+field("company")+field("title")+'</div>'+
    field("city")+field("address","工作地址")+'<div class="job-row three">'+field("kind")+field("experience")+field("education")+'</div>'+
    salaryField+'<div class="job-row">'+field("deadline","申请截止日期","date")+field("other","其他要求","text","快速到岗")+'</div>'+
    (job.count?field("count"):'<input type="hidden" name="count" value="">')+'</section>'
}
function rememberJobInput() {
  const form=el("jdFields")
  if(form) sessionStorage.setItem("jobEdit."+id,JSON.stringify({revision:state.revision,fields:Object.fromEntries(new FormData(form))}))
}
function jobFacts(job) {
  const values=[["工作城市",job.city],["薪资范围",job.salary],["职位类型",job.kind],["经验/学历",[job.experience,job.education].filter(Boolean).join(" · ")],["招聘人数",job.count]]
  return '<h2>'+esc(job.title)+'</h2><dl>'+values.filter(([,v])=>v).map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join("")+'</dl>'
}
function messageHtml(m) {
  if(m.role==="user"){
    const sent=new Date(m.sent_at||"")
    let time=""
    if(Number.isFinite(sent.getTime())){
      const day=sent.toDateString()===new Date().toDateString()?"今天":sent.toLocaleDateString("zh-CN")
      time=day+" "+sent.toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit",hour12:false})
    }
    const me=window.calibrationIdentity()
    return '<article class="cx-message cx-self"><div class="cx-message-meta">'+esc(me.name)+(time?' <time>'+esc(time)+'</time>':'')+'</div>'+
      '<div class="cx-message-line"><div class="cx-message-tools"><button type="button" class="cx-icon" aria-label="复制消息" data-copy-self>'+
      '<img src="product/assets/1220-25086-imgIconCopy.svg" alt=""></button></div><div class="cx-bubble"><p class="line">'+esc(m.text)+'</p></div>'+
      '<span class="cx-avatar" aria-hidden="true">'+me.photo+'</span></div></article>'
  }
  const copy='<button type="button" class="copy-message" title="复制这条消息" aria-label="复制这条消息"><img src="product/assets/flow-imgIconICopy.svg" alt=""></button>'
  return '<div class="thread-message">'+agent+'<p class="line">'+esc(m.text)+'</p>'+copy+'</div>'
}

function revealArrival(element) {
  if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  element.animate(
    [{opacity:0.35, transform:"translateY(3px)"}, {opacity:1, transform:"translateY(0)"}],
    {duration:220, easing:"cubic-bezier(.2,.7,.3,1)"}
  )
}

function publishedHistory(messages, card) {
  const origin = el("origin")
  // Publishing freezes the original conversation. Keep its DOM while judgments update.
  if (origin.querySelector(".history-body")) return
  const stream = el("stream")
  let start = Math.max(0, messages.length - 2)
  origin.innerHTML = (start ? '<div class="history-edge" aria-hidden="true"></div>' : '') +
    '<div class="history-body" aria-label="原对话（仅你可见）">' +
    messages.slice(start).map(messageHtml).join("") + '</div>' + card
  if (!start) return

  const edge = origin.querySelector(".history-edge")
  const history = origin.querySelector(".history-body")
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting) || !start) return
    observer.unobserve(edge)
    const anchor = history.firstElementChild
    const before = anchor.getBoundingClientRect().top
    const next = Math.max(0, start - 8)
    history.insertAdjacentHTML("afterbegin", messages.slice(next, start).map(messageHtml).join(""))
    start = next
    if (!start) edge.remove()
    stream.scrollTop += anchor.getBoundingClientRect().top - before
    if (start) observer.observe(edge)
    else observer.disconnect()
  }, {root:stream, rootMargin:"64px 0px 0px"})
  observer.observe(edge)
}

function renderJob() {
  if (!state.job) return
  const job = state.job
  el("jobTitle").textContent = job.title || "新招聘对话"
  const cardHeading = status => '<div class="card-heading">'+icon("send")+'发布新职位<small>'+status+'</small></div>'
  const empty = !state.messages.length && !state.published_at
  flow.querySelector(".thread").classList.toggle("welcome-thread", empty)
  if (state.published_at) {
    publishedHistory(state.messages, agent+
      '<section class="card publication jd-compact">'+cardHeading("已发布")+jobFacts(job)+
      '<div class="card-foot"><span>'+icon("check")+'已发布</span>'+button("showJD","查看 JD",'class="plain"')+'</div></section>')
    return
  }
  el("origin").innerHTML = empty ? agent+'<div class="welcome"><h1>你想招什么样的人？</h1><p>告诉我岗位和招聘要求，我来帮你整理 JD。</p><div class="starters">'+
    button("startJD","发布新职位")+button("example","填入示例")+(config.jobs.length?button("copyList","复制已有 JD"):"")+'</div></div>' : state.messages.map(messageHtml).join("")
  let form = ""
  if (!empty && state.phase === "job_draft" && job.title) {
    form=agent+'<section class="card publication jd-compact">'+cardHeading("待发布")+jobFacts(job)+
      '<p class="publish-note">已根据你的需求生成职位信息，查看并完善后即可发布。</p><div class="card-foot publish-actions">'+
      button("cancelJob","取消",'class="plain"')+button("reviewJob","去发布职位 ›",'class="publish"')+'</div></section>'

  }
  el("chat").innerHTML = form
  renderComposer(empty?'发送消息，告诉 xMatrix 你的招聘需求':'补充岗位要求…')
}
function renderComposer(placeholder,published=false) {
  if(el("message")?.placeholder===placeholder)return
  const voice=published && (window.SpeechRecognition||window.webkitSpeechRecognition)
    ? '<button data-nav="dictate" aria-label="语音输入"><img src="product/assets/1264-30064-imgIconMic.svg" width="20" height="20" alt=""></button>' : ""
  el("composeSlot").innerHTML = '<div class="composer thread-composer"><button data-nav="'+(published?'attach':'add')+'" aria-label="更多输入方式" title="更多输入方式">'+icon("plus")+
    '</button><textarea rows="1" id="message" aria-label="'+(published?'团队消息':'招聘需求')+'" maxlength="4000" placeholder="'+placeholder+'"></textarea>'+voice+
    '<button class="send" data-act="'+(published?'note':'message')+'" aria-label="发送" title="发送">'+icon("arrow")+'</button></div>'
  el("message").value = sessionStorage.getItem("message."+id)||""
  syncComposer()
}
function syncComposer() {
  const field=el("message")
  if(!field) return
  field.style.height="auto"
  field.style.height=Math.min(92,field.scrollHeight)+"px"
  flow.querySelector(".send").disabled=field.readOnly || !field.value.trim()
}

function syncLocalLinks() {
  if(!config?.threads)return
  let rows=config.threads
  if(state?.job && (state.messages.length || state.published_at)){
    rows=[{id,title:state.job.title||state.messages.find(m=>m.role==="user")?.text||"新招聘对话",published:state.published_at,phase:state.phase},...rows.filter(row=>row.id!==id)]
  }
  updatePublishedTasks(rows.filter(row=>row.published))
  for(const [listId,items] of [["tasks",rows.filter(row=>row.published)],["recent",rows]]){
    const list=document.getElementById(listId)
    list.querySelectorAll("[data-local-id]").forEach(node=>node.remove())
    const fragment=document.createDocumentFragment()
    for(const item of items){
      const link=document.createElement("a")
      link.className=listId==="tasks"?"task":"recent-item"
      link.dataset.localId=item.id
      link.href="./?session="+encodeURIComponent(item.id)
      link.classList.toggle("active",!host.hidden && item.id===id)
      link.title=item.title
      const title=document.createElement("span")
      title.textContent=item.title
      link.append(title)
      fragment.append(link)
    }
    list.prepend(fragment)
  }
}
function showFlow(){
  host.hidden=false
  document.body.classList.add("local-thread")
  document.getElementById("brief").classList.remove("active")
  document.getElementById("newChat").classList.remove("active")
  document.title=(state?.job?.title||"招聘对话")+" · xMatrix"
}
function initProduct(){
  const nativeInput=document.getElementById("prompt")
  const productForm=document.getElementById("composer")
  const fill=value=>{
    nativeInput.value=value
    nativeInput.dispatchEvent(new Event("input",{bubbles:true}))
    nativeInput.focus()
  }
  const more=document.getElementById("attach")
  const options=document.createElement("dialog")
  options.className="copy-picker"
  document.body.append(options)
  more.title=more.ariaLabel="更多输入方式"
  more.onclick=()=>{
    options.innerHTML='<h2>添加招聘需求</h2><div><button data-file>导入 JD 文本</button><button data-example>用测试工程师岗位体验完整流程</button>'+
      (config.jobs.length?'<button data-copy>复制已有 JD</button>':'')+'</div><button data-close>取消</button>'
    options.showModal()
  }
  options.onclick=async e=>{
    const b=e.target.closest("button")
    if(!b || busy)return
    if(b.hasAttribute("data-copy")){
      options.innerHTML='<h2>复制已有 JD</h2><div>'+config.jobs.map(j=>'<button data-source="'+esc(j.id)+'">'+esc(j.title)+'</button>').join("")+'</div><button data-close>取消</button>'
      return
    }
    if(b.dataset.source){
      busy=true
      try{
        const key=crypto.randomUUID(), copy=calibrationApi(key)
        const opened=await copy.open()
        await copy.jobAction("copy",opened.revision,{source:b.dataset.source})
        location.assign("./?session="+key)
      }catch(err){notice(err.message)}finally{busy=false}
      return
    }
    options.close()
    if(b.hasAttribute("data-example"))fill(example)
    if(b.hasAttribute("data-file")){
      const file=document.createElement("input")
      file.type="file";file.accept=".txt,.md,text/plain,text/markdown"
      file.onchange=async()=>{
        try{
          const doc=file.files[0]
          if(!doc)return
          if(doc.size>16000)throw Error("JD 文本最多 4000 字。")
          const value=[nativeInput.value,await doc.text()].filter(Boolean).join("\n")
          if(value.length>4000)throw Error("JD 文本最多 4000 字。")
          fill(value)
        }catch(err){notice(err.message)}
      }
      file.click()
    }
  }
  nativeInput.addEventListener("input",()=>sessionStorage.setItem("message."+id,nativeInput.value))
  productForm.addEventListener("submit",async e=>{
    e.preventDefault();e.stopImmediatePropagation()
    const text=nativeInput.value.trim()
    if(!text || busy)return
    if(openProductQuestion(text)){
      fill("")
      nativeInput.blur()
      return
    }
    busy=true
    nativeInput.readOnly=true
    const feedback=document.createElement("p")
    feedback.setAttribute("role","status")
    feedback.className="request-status"
    feedback.textContent="正在整理岗位要求"
    productForm.after(feedback)
    try{
      const useId=(state?.messages?.length || state?.published_at)?crypto.randomUUID():id
      const target=calibrationApi(useId)
      const opened=await target.open()
      await target.jobAction("message",opened.revision,{text})
      sessionStorage.removeItem("message."+id)
      location.assign("./?session="+encodeURIComponent(useId)+"#reply")
    }catch(err){notice(err.message);busy=false}finally{nativeInput.readOnly=false;feedback.remove()}
  },true)
  productForm.inert=false
  const mobileMenu=document.getElementById("mobile-menu")
  mobileMenu.onclick=()=>document.body.classList.toggle("mobile-nav")
  document.getElementById("mobile-shade").onclick=()=>document.body.classList.remove("mobile-nav")
  document.addEventListener("click",e=>{
    const trigger=e.target.closest(".primary-nav button,.rail>.icon-button,.rail-bottom [aria-label=通知],.group-list button,.all-tasks")
    if(!trigger)return
    document.body.classList.remove("mobile-nav")
    if(!host.hidden){
      if(trigger.id==="newChat"){e.preventDefault();e.stopImmediatePropagation();location.assign("./?view=chat");return}
      host.hidden=true
      document.body.classList.remove("local-thread")
      history.replaceState(null,"","./")
      document.title="xMatrix · 招聘工作台"
      syncLocalLinks()
    }
  },true)
}
function report(e) {
  if (e.status === 409) conflict = true
  el("notice").textContent = e.message + (conflict ? " 请刷新，载入服务端保存的进度。" : "")
}
function queueSave() {
  clearTimeout(timer)
  const value = draft, selected = directions()
  write = write.catch(() => {}).then(async () => {
    if (conflict || state.phase !== "editing" || state.draft_text === value) return
    state = await api.save(state.revision, selected, value)
    if (draft === value) sessionStorage.removeItem("draft."+id)
  })
  write.catch(report)
  return write
}
function edit(value) {
  draft = value
  sessionStorage.setItem("draft."+id, JSON.stringify({value, revision:state.revision, base:state.draft_text}))
  updateEditor()
  clearTimeout(timer)
  timer = setTimeout(queueSave, 250)
}
function updateEditor() {
  const n = lines(draft).length
  el("count").textContent = n + "/5"
  el("hint").textContent = n > 5 ? `最多 5 个方向，请合并或删掉 ${n-5} 个` : n === 5 ? "已经 5 个了，其余可以之后直接告诉我" : ""
  el("hint").classList.toggle("error", n > 5)
  el("submit").disabled = !n || n > 5 || busy
  el("grid").innerHTML = config.directions.slice(group*4,group*4+4).map(s => {
    const checked = directions().includes(s)
    return button("toggle", (checked ? "✓ " : "＋ ") + label(s),
      `data-i="${config.directions.indexOf(s)}" aria-pressed="${checked}" ${!checked && n>=5 ? "disabled" : ""}`)
  }).join("")
}
function renderEditor() {
  el("chat").innerHTML = agent + "<p>挑候选人时，你最看重哪几个方向？选 1–5 个就好，推荐的方向也可以改成自己的说法。</p>" +
    '<section class="card"><div class="row"><h1>选择你最看重的方向</h1><b class="counter" id="count"></b></div>' +
    '<p class="muted">每行一个方向，最多 5 个。</p><textarea id="draft" aria-label="你最看重的方向" maxlength="12000"></textarea>' +
    '<div class="inputline">'+button("expand","展开编辑",'class="plain"')+'</div><p class="hint" id="hint"></p>'+
    '<div class="row"><small>Agent 根据 JD 推荐</small>'+button("group","换一组",'class="plain"')+
    '</div><div id="grid" class="grid"></div>'+button("submit","选好了",'id="submit" class="primary"')+'</section>'
  el("draft").value = draft
  updateEditor()
}
function sampleRow(s) {
  const r = s.resume
  if (!r) {
    const failed = s.status === "failed"
    return '<section class="sample sample-wait" data-sample="'+s.index+'"><span>参考简历 '+(s.index+1)+'</span>'+
      (failed ? '<span>暂时未能生成</span>'+button("retry","重试",`data-i="${s.index}"`) : '<span class="request-status">正在准备</span>')+'</section>'
  }
  return '<button class="sample sample-open candidate-card" data-sample="'+s.index+'" data-act="open" data-i="'+s.index+'"><span class="candidate-head"><strong class="candidate-name">'+esc(r.name)+'</strong><small>'+esc(s.verdict||"待判断")+'</small></span>'+
    '<span class="candidate-meta">'+esc(r.role)+' · '+esc(r.basics)+'</span><span class="candidate-point"><img src="product/assets/flow-imgIconICheck.svg" width="16" height="16" alt=""><span>'+esc(r.facts[0]||"")+'</span></span></button>'
}
function deliveryText() {
  if (state.samples.some(s=>s.status==="pending")) return "我在按刚刚确认的方向准备三份模拟简历。哪份先准备好，你就可以先看哪份。"
  if (state.samples.some(s=>s.status==="failed")) return "已准备好的模拟简历可以先看。其余的可以单独重试。"
  return "三份模拟简历准备好了。按这个岗位的要求，你愿意和谁进一步聊聊？"
}
function overview() {
  const seen = state.samples.filter(s => s.verdict).length
  return `<div class="row review-title"><h2>参考简历</h2><small>已判断 ${seen} / 3</small></div><div class="sample-list">`+
    state.samples.map(sampleRow).join("")+"</div>"
}
function adjacentSample(index, step) {
  for (let i=index+step; i>=0 && i<state.samples.length; i+=step) {
    if (state.samples[i].resume) return i
  }
  return null
}
function syncSamplePager() {
  for (const control of el("chat").querySelectorAll("[data-step]")) {
    control.disabled=adjacentSample(current,Number(control.dataset.step))===null
  }
}
function showPageTurn(previous, current) {
  const body = el("chat").querySelector(".file-body")
  if (body && previous !== current) body.dataset.turn = current > previous ? "forward" : "back"
}
function details(s) {
  const r = s.resume
  const locked = state.phase === "completed"
  const choosing = judgmentDrafts.get(s.index)?.verdict
  const answers = ["不合适","可能合适","合适"].map(v => button("verdict",v,`data-v="${v}" aria-pressed="${(choosing??s.verdict)===v}"`)).join("")
  let reasonArea = ""
  if (choosing && choosing !== "合适") reasonArea = '<div class="reason"><h3>再帮我确认一下</h3><p>'+
    (choosing==="可能合适" ? "你还想了解哪一点？" : "主要哪里不符合预期？")+'</p>'+
    r.reasons.map((v,i)=>button("quick",v,`data-i="${i}"`)).join("")+
    '<textarea id="reason" maxlength="3000" aria-label="具体原因"></textarea><div class="row">'+button("skip","跳过")+button("send","提交")+'</div></div>'
  const turnPage = (step, label) => '<button type="button" data-act="page" data-step="'+step+'" aria-label="'+label+'" title="'+label+'"></button>'
  return '<div class="review-item"><section class="card candidate-card review-file"><div class="file-bar"><span>'+documentIcon+'参考简历</span>'+
    button("back","查看全部",'class="file-link" aria-label="查看全部参考简历"')+'</div><div class="file-body">'+
    '<h2 class="candidate-name">'+esc(r.name)+'</h2><p class="file-meta">'+[r.role,r.basics].filter(Boolean).map(esc).join(' · ')+'</p><div class="facts">'+list(r.facts)+'</div>'+
    '<button data-act="resume" class="file-link resume-link">查看完整简历'+icon("chev")+'</button></div>'+
    (s.verdict ? '<p class="file-verdict">已判断为'+esc(s.verdict)+(s.reason ? ' · '+esc(s.reason) : '')+'</p>' : "")+
    (locked ? "" : '<div class="actions">'+answers+'</div>'+reasonArea)+'</section>'+
    '<div class="file-pager" role="group" aria-label="切换参考简历">'+turnPage(-1,"上一份简历")+'<span>'+(s.index+1)+' / '+state.samples.length+'</span>'+turnPage(1,"下一份简历")+'</div></div>'
}
function render() {
  renderJob()
  renderWorkspace()
  el("finderStatus").hidden = !(state.published_at || (!state.job && state.published_jd))
  if(state.job && !state.published_at) return
  const editing = state.phase==="editing"
  renderComposer("发送团队消息，@xMatrix 发起提问",true)
  el("teamNotes").innerHTML=(state.notes||[]).map(messageHtml).join("")
  if (editing) return renderEditor()
  const caseSamples=state.samples.some(sample=>sample.mode==="portfolio")
  const caseDetail=current !== null && caseSamples
  el("confirmedDirections").innerHTML='<section class="bubble"><b>'+(caseSamples?"岗位已确认的方向":"我最看重的方向")+'</b>'+list(lines(state.draft_text))+'</section>'
  let html = (caseDetail ? '<section class="case-delivery">' : '')+agent+
    '<p class="delivery-text">'+deliveryText()+'</p>'
  html += current === null ? overview() : details(state.samples[current])
  if (caseDetail) html += '</section>'
  if (state.phase === "completed") {
    html += '<section class="summary" aria-labelledby="sourcingTitle">'+agent+
      '<h2 id="sourcingTitle" tabindex="-1">接下来的寻访方向</h2>'+
      sourcingSummary(state).map(text=>'<p>'+esc(text)+'</p>').join("")+
      '<button class="file-link summary-link" data-nav="results">回看三份判断'+icon("chev")+'</button></section>'
  }
  el("chat").innerHTML = html
  syncSamplePager()
  if(el("reason")) el("reason").value = judgmentDrafts.get(current).reason
}
function showSheet(title,body) {
  el("sheetTitle").textContent=title
  el("sheetBody").innerHTML=body
  if(!el("sheet").open)el("sheet").showModal()
}
async function decide(verdict, why) {
  const previous = current
  const item=flow.querySelector(".review-item")
  const controls=item.querySelectorAll("button:enabled, textarea:enabled")
  item.setAttribute("aria-busy","true")
  for(const control of controls) control.disabled=true
  try {
    state = await api.decide(state.revision,current,verdict,why)
  } finally {
    item.removeAttribute("aria-busy")
    for(const control of controls) control.disabled=false
  }
  judgmentDrafts.delete(current)
  const next = state.samples.find(s=>s.status==="ready" && !s.verdict)
  current = next?.index ?? null
  render()
  const reply=state.phase==="completed" ? el("chat").querySelector(".summary") : null
  if(reply) {
    reply.classList.add("summary-arrived")
    reply.scrollIntoView({block:"start",behavior:"instant"})
    el("sourcingTitle").focus({preventScroll:true})
  } else if (next) showPageTurn(previous, current)
  el("replyStatus").textContent=reply ? "三份判断已保存，寻访方向已整理好。" : next ? "已保存判断。下一份参考简历，"+next.resume.name : "已保存判断。"
}
async function act(b) {
  const a=b.dataset.act, i=Number(b.dataset.i)
  if(a==="note"){
    const field=el("message"),text=field.value.trim()
    if(!text)return
    field.readOnly=true
    try{
      const updated=await api.jobAction("note",state.revision,{text})
      state.notes=updated.notes
      el("teamNotes").innerHTML=updated.notes.map(messageHtml).join("")
      field.value=""
      sessionStorage.removeItem("message."+id)
      syncComposer()
      el("teamNotes").lastElementChild?.scrollIntoView({block:"nearest",behavior:"instant"})
      el("notice").textContent=""
    }finally{field.readOnly=false;field.focus()}
    return
  }
  if(a==="reviewJob"){
    const saved=JSON.parse(sessionStorage.getItem("jobEdit."+id)||"null")
    const fields=saved?.revision===state.revision?saved.fields:state.job
    showSheet("发布新职位",'<div class="job-hint">已根据你的需求生成职位信息，浅绿色内容可修改，请确认后发布</div><form id="jdFields" class="jobfields">'+jobForm(fields)+'</form>'+
      '<p id="reviewError" role="alert"></p><div class="panel-actions">'+button("saveJob","保存草稿")+
      button("publish","确认并发布",'class="primary"')+'</div>')
    const role=document.createElement("small")
    role.textContent=fields.title
    el("sheetTitle").append(" ",role)
    return
  }
  if(a==="cancelJob"){
    state=await api.jobAction("cancel",state.revision,{})
    render()
    el("message").focus()
    return
  }
  if(a==="showJD"){showSheet(state.job.title,'<p class="line">'+esc(state.job.description)+'</p>');return}
  if(a==="startJD" || a==="example"){
    if(el("sheet").open) el("sheet").close()
    const field=el("message")
    field.value=a==="example"?example:"我想发一个 JD"
    field.dispatchEvent(new Event("input",{bubbles:true}))
    field.focus()
    if(a==="startJD") await act(flow.querySelector(".send"))
    return
  }
  if(a==="copyList"){showSheet("复制已有 JD",config.jobs.map(j=>button("copyJob",j.title,`data-source="${esc(j.id)}"`)).join(" "));return}
  if(a==="copyJob"){state=await api.jobAction("copy",state.revision,{source:b.dataset.source});el("sheet").close();render();return}
  if(["message","saveJob","publish"].includes(a)) {
    el("notice").textContent=""
    let followReply=true
    const form=el("jdFields"), fields=form?Object.fromEntries(new FormData(form)):null
    if(a==="message") {
      const text=el("message").value.trim()
      if(!text) {el("message").focus();return}
      if(el("sheet").open && form && Object.keys(fields).some(k=>fields[k]!==state.job[k])) state=await api.jobAction("job-draft",state.revision,{fields})
      const field=el("message"), original=field.value
      const pending=document.createElement("div")
        pending.innerHTML=messageHtml({role:"user",text,sent_at:new Date().toISOString()})+agent+
        '<p class="request-status" role="status">正在整理岗位要求</p>'
      el("chat").after(pending)
      field.readOnly=true
      field.value=""
      syncComposer()
      stream.scrollTop=stream.scrollHeight
      try {
        state=await api.jobAction("message",state.revision,{text})
        followReply=stream.scrollHeight-stream.scrollTop-stream.clientHeight<100
      } catch(error) {
        field.value=original
        throw error
      } finally {
        pending.remove()
        field.readOnly=false
        syncComposer()
      }
      sessionStorage.removeItem("message."+id)
    } else {
      if(a==="publish")el("reviewError").textContent="正在保存岗位并整理校准方向…"
      state=await api.jobAction(a==="publish"?"publish":"job-draft",state.revision,{fields})
      el("sheet").close()
      if(a==="publish"){config.jobs=[{id,title:state.job.title},...config.jobs.filter(j=>j.id!==id)];el("notice").textContent="";draft=state.draft_text;config.directions=state.suggestions}
    }
    sessionStorage.removeItem("jobEdit."+id)
    render()
    if(a==="publish")el("chat").scrollIntoView({block:"start"})
    if(a==="saveJob")el("notice").textContent="草稿已保存"
    if(a==="message") {
      const reply=el("origin").querySelector(".thread-message:last-child .line")
      revealArrival(reply)
      el("replyStatus").textContent=reply?.textContent||""
      const draftCard = el("chat").querySelector(".publication")
      if(followReply && draftCard) draftCard.scrollIntoView({block:"center"})
      else if(followReply) stream.scrollTop=stream.scrollHeight
    }
    return
  }
  if (a==="group") { group=(group+1)%Math.ceil(config.directions.length/4); updateEditor() }
  if (a==="toggle") {
    const s=config.directions[i], old=lines(draft)
    edit((old.includes(s) ? old.filter(x=>x!==s) : [...old,s]).join("\n"))
    el("draft").value=draft
  }
  if (a==="expand") {
    showSheet("编辑用人方向",'<textarea id="wide" aria-label="编辑用人方向" maxlength="12000"></textarea>'+button("close","完成编辑",'class="primary"'))
    el("wide").value=draft
  }
  if (a==="close") el("sheet").close()
  if (a==="submit") {
    await queueSave()
    if(conflict) return
    state=await api.submit(state.revision,directions(),draft)
    render()
    revealArrival(el("chat").querySelector(".delivery-text"))
    el("replyStatus").textContent=deliveryText()
  }
  if (a==="retry") {state=await api.retry(i);render()}
  if (a==="open" || a==="back" || a==="page") {
    const previous=current
    if (a==="page") {
      const target=adjacentSample(current,Number(b.dataset.step))
      if (target===null) return
      current=target
    } else current=a==="open" ? i : null
    render()
    if (current===null) {
      el("chat").querySelector('[data-sample="'+previous+'"]')?.focus({preventScroll:true})
    } else {
      const pager=el("chat").querySelector(".file-pager")
      const focus=pager.querySelector('[data-step="'+(b.dataset.step||1)+'"]:enabled') || pager.querySelector("button:enabled") || el("chat").querySelector('[data-act="back"]')
      focus.focus({preventScroll:true})
      el("replyStatus").textContent="第 "+(current+1)+" 份参考简历，"+state.samples[current].resume.name
      if (a==="page") showPageTurn(previous, current)
      else revealArrival(el("chat").querySelector(".file-body"))
    }
    return
  }
  if (a==="resume" || a==="browseResume") {
    const index=a==="resume"?current:i
    const r=state.samples[index].resume
    const adjacent=(index,title)=>button("browseResume",title,`data-i="${index}" ${state.samples[index]?.resume?"":"disabled"}`)
    showSheet(r.name,`<div class="resume-nav"><span>参考简历 ${index+1} / 3</span><div>${adjacent(index-1,"上一份")}${adjacent(index+1,"下一份")}</div></div><p>${esc(r.role)}</p><p>${esc(r.basics)}</p><h3>职业概述</h3>${list(r.facts)}<h3>核心技能</h3><p>${esc(r.skills)}</p><h3>工作经历</h3>${list(r.jobs)}<h3>项目经历</h3><p class="line">${esc(r.project)}</p>` + (r.education ? '<h3>教育经历</h3><p>'+esc(r.education)+'</p>' : ''))
  }
  if (a==="verdict") {
    const verdict=b.dataset.v
    if (verdict==="合适") return decide(verdict,"")
    if (judgmentDrafts.get(current)?.verdict!==verdict) {
      const saved=state.samples[current]
      judgmentDrafts.set(current,{verdict,reason:saved.verdict===verdict ? saved.reason||"" : ""})
    }
    render()
  }
  if (a==="quick") {
    const reason=state.samples[current].resume.reasons[i]
    judgmentDrafts.get(current).reason=reason
    el("reason").value=reason
  }
  if (a==="skip" || a==="send") {
    const pending=judgmentDrafts.get(current)
    await decide(pending.verdict,a==="skip"?"":pending.reason.trim())
  }
}
flow.addEventListener("input",e=>{
  if(e.target.matches("[data-pay]")){
    const row=e.target.closest(".pay-row")
    const [low,high,months]=[...row.querySelectorAll("[data-pay]")].map(control=>control.value)
    row.querySelector("[name=salary]").value=low||high?[low,high].map(n=>n?Number(n)/1000+"K":"待定").join("–")+"·"+months+"薪":""
  }
  if(e.target.id==="message"){sessionStorage.setItem("message."+id,e.target.value);syncComposer()}
  if(e.target.closest("#jdFields"))rememberJobInput()
  if(e.target.id==="draft" || e.target.id==="wide"){
    edit(e.target.value)
    if(e.target.id==="wide") el("draft").value=draft
  }
  if(e.target.id==="reason") judgmentDrafts.get(current).reason=e.target.value
})
flow.addEventListener("click",e=>{
  const format=e.target.closest("[data-fmt]")?.dataset.fmt
  if(!format)return
  const editor=el("jdFields").elements.description
  const {selectionStart:start,selectionEnd:end}=editor
  const selected=editor.value.slice(start,end)
  const mark={bold:"**",italic:"*",bullet:"- ",number:"1. ",quote:"> "}[format]
  const inline=format==="bold"||format==="italic"
  const insert=inline?mark+selected+mark:selected.split("\n").map((line,i)=>(format==="number"?(i+1)+". ":mark)+line).join("\n")
  if(editor.value.length-end+start+insert.length>editor.maxLength)return
  editor.setRangeText(insert,start,end,"end")
  if(inline)editor.setSelectionRange(start+mark.length,end+mark.length)
  editor.focus()
  rememberJobInput()
})
flow.addEventListener("click",async e=>{
  const b=e.target.closest("button[data-act]")
  if(!b || busy || conflict) return
  busy=true
  try { await act(b) } catch(err) {if(el("sheet").open && el("reviewError")) el("reviewError").textContent=err.message;else report(err)} finally {busy=false;if(el("count"))updateEditor()}
})
function renderWorkspace() {
  el("results").hidden=!!state.job && !state.published_at
  syncLocalLinks()
}
flow.addEventListener("click",e=>{
  const tab=e.target.closest("[data-roster-tab]")
  if(tab){
    flow.querySelectorAll("[data-roster-tab]").forEach(b=>b.setAttribute("aria-pressed",b===tab))
    el("rosterEmpty").textContent=tab.dataset.rosterTab==="new"?"暂无候选人":"暂无"+statusLabels[tab.dataset.rosterTab]+"记录"
    return
  }
  const key=e.target.closest("[data-nav]")?.dataset.nav
  if(!key || !state)return
  if(key==="roster"){
    showSheet("候选人",'<div class="drawer-tabs roster-tabs" aria-label="候选人状态">'+
      Object.entries(statusLabels).map(([key,label],i)=>'<button data-roster-tab="'+key+'" aria-pressed="'+(i===0)+'"><img src="product/assets/flow-'+statusIcons[key]+'.svg" alt="">'+esc(label)+'</button>').join("")+
      '</div><p class="empty-panel" id="rosterEmpty">暂无候选人</p>')
    return
  }
  if(key==="attach"){
    const input=document.createElement("input")
    input.type="file";input.accept=".txt,.md,text/plain,text/markdown"
    input.onchange=async()=>{
      const file=input.files[0],field=el("message")
      if(!file||!field)return
      if(file.size>16000){el("notice").textContent="文本超过输入框长度。";return}
      const value=[field.value,await file.text()].filter(Boolean).join("\n")
      if(value.length>4000){el("notice").textContent="消息最多 4000 字。";return}
      field.value=value;field.dispatchEvent(new Event("input",{bubbles:true}));field.focus()
    }
    input.click();return
  }
  if(key==="dictate"){
    const speech=new (window.SpeechRecognition||window.webkitSpeechRecognition)()
    speech.lang="zh-CN"
    speech.onresult=e=>{
      const field=el("message")
      field.value=(field.value+e.results[0][0].transcript).slice(0,4000)
      field.dispatchEvent(new Event("input",{bubbles:true}))
    }
    speech.onerror=()=>{el("notice").textContent="语音输入暂不可用，可以直接输入文字。"}
    speech.start();return
  }
  if(key==="info")return showSheet("对话信息",'<h3>'+esc(el("jobTitle").textContent)+'</h3><p>本地招聘对话 · 仅你可见</p><p>'+esc(el("mode").textContent)+'</p>')
  if(key==="add")return showSheet("招聘需求",'<div class="add-actions">'+button("example","填入岗位示例")+(config.jobs.length?button("copyList","复制已有 JD"):"")+'</div>')
  if(key==="stage"){
    if(current!==null){current=null;render()}
    const target=el("draft")||flow.querySelector(".review-title")
    target?.scrollIntoView({block:"center"})
  }
  if(key==="results")showSheet("三份简历的判断",state.samples.map(s=>'<div class="result-item">'+
    (s.resume ? button("browseResume",s.resume.name,'class="file-link" data-i="'+s.index+'" aria-label="查看'+esc(s.resume.name)+'的参考简历"') : '<b>参考简历 '+(s.index+1)+'</b>')+
    '<span>'+esc(s.verdict||"待判断")+'</span>'+(s.reason?'<p>'+esc(s.reason)+'</p>':"")+'</div>').join(""))
})
flow.addEventListener("keydown",e=>{
  if(e.key==="Escape")document.body.classList.remove("drawer")
  if(e.target.id==="message" && e.key==="Enter" && !e.shiftKey && !e.isComposing && e.keyCode!==229){
    e.preventDefault()
    flow.querySelector(".send")?.click()
  }
})
flow.addEventListener("click",async event=>{
  const copy=event.target.closest(".copy-message,[data-copy-self]")
  if(!copy)return
  try{
    await navigator.clipboard.writeText(copy.closest(".thread-message,.cx-message").querySelector(".line").textContent)
    el("notice").textContent="消息已复制"
  }catch{el("notice").textContent="浏览器未允许复制，可以选中文字复制。"}
})
const stream=el("stream")
function updateJump(){
  el("jumpLatest").hidden=stream.scrollHeight-stream.scrollTop-stream.clientHeight<100
}
stream.addEventListener("scroll",updateJump,{passive:true})
new ResizeObserver(updateJump).observe(flow.querySelector(".thread-stream"))
el("jumpLatest").onclick=()=>stream.scrollTo({top:stream.scrollHeight,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
el("closeSheet").onclick=()=>el("sheet").close()
el("sheet").onclick=e=>{if(e.target===el("sheet") && e.clientY<el("sheet").getBoundingClientRect().top)el("sheet").close()}
document.addEventListener("visibilitychange",()=>{if(document.hidden && state?.phase==="editing")queueSave()})
async function poll() {
  if(!busy && state?.phase==="reviewing" && state.samples.some(s=>s.status==="pending")) {
    try {
      const old = state, fresh = await api.restore()
      if (old === state && !busy && JSON.stringify(old.samples)!==JSON.stringify(fresh.samples)) {
        state=fresh
        if(current===null && fresh.phase===old.phase && el("chat").querySelector(".sample-list")){
          for(const sample of fresh.samples){
            const before=old.samples.find(s=>s.index===sample.index)
            if(JSON.stringify(before)===JSON.stringify(sample))continue
            const row=el("chat").querySelector('[data-sample="'+sample.index+'"]')
            row.outerHTML=sampleRow(sample)
            if(sample.resume)revealArrival(el("chat").querySelector('[data-sample="'+sample.index+'"]'))
          }
        } else if(current===null)render()
        else syncSamplePager()
        const intro=el("chat").querySelector(".delivery-text")
        if(intro && intro.textContent!==deliveryText())intro.textContent=deliveryText()
        const ready=fresh.samples.filter(s=>s.status==="ready").length
        el("replyStatus").textContent=ready+" / "+fresh.samples.length+" 份参考简历已准备好。"+(fresh.samples.some(s=>s.status==="failed")?"未生成的简历可以重试。":"")
      }
    }catch(e){report(e)}
  }
  setTimeout(poll,950)
}
try {
  config=await (await productRequest("/api/demo")).json()
  const response=await productRequest("/api/threads")
  if(!response.ok) throw new Error("暂时无法读取招聘任务，请刷新后再试。")
  const threads=await response.json()
  const requestedId=url.searchParams.get("session")
  const reviewId=entry==="review" ? crypto.randomUUID() : resolveReviewId(threads,requestedId)
  // Historical review URLs still open their own decisions. Actual jobs always keep their own IDs.
  config.threads=threads.filter(row=>!row.case_review || row.id===reviewId)
  config.jobs=config.threads.filter(row=>row.published)
  id=requestedId || (entry==="review" ? reviewId : entry==="draft" ? draftEntrySession() : history.state?.draftId || crypto.randomUUID())
  api=calibrationApi(id)
  if (url.searchParams.get("view")==="chat") {
    history.replaceState({...history.state,draftId:id},"",url.pathname+url.search)
    if(entryDraft) sessionStorage.setItem("message."+id,entryDraft)
  }
  initProduct()
  if(entry) {
    state=await api.openCase(entry, entry === "draft" ? (entryDraft || "").trim() : "")
    history.replaceState(null,"","./?session="+encodeURIComponent(id))
    if(state.published_at && !config.jobs.some(j=>j.id===id)) config.jobs.unshift({id,title:state.job.title})
  } else if(restoring) state=await api.open()
  syncLocalLinks()
  if(state && (!state.job || state.messages.length || state.published_at)){
    showFlow()
    if(state.job) config.directions=state.suggestions
    draft=state.draft_text
    const pending = JSON.parse(sessionStorage.getItem("draft."+id) || "null")
    if(state.phase==="editing" && pending && (pending.revision===state.revision || pending.base===state.draft_text)) {
      draft=pending.value
      queueSave()
    }
    el("mode").textContent=config.mode==="example" ? "离线体验 · JD 与模拟简历使用本地模板" : "内容由 AI 生成，关键信息建议再次确认"
    if(!state.job)el("jobTitle").textContent="全栈工程师"
    const caseReview=state.samples.some(sample=>sample.mode==="portfolio")
    if(caseReview) {
      try { localStorage.setItem(reviewStorageKey,JSON.stringify({id,preference:""})) } catch {}
    }
    if(caseReview && state.phase==="reviewing") current=state.samples.find(sample=>!sample.verdict)?.index ?? null
    render()
    if(restoring && url.hash==="#reply"){
      history.replaceState(history.state,"",url.pathname+url.search)
      const reply=el("origin").querySelector(".thread-message:last-child .line")
      revealArrival(reply)
      stream.scrollTop=stream.scrollHeight
    }
    const target=state.phase==="completed" ? el("chat").querySelector(".summary") : caseReview ? el("chat").querySelector(".case-delivery")
      : state.published_at ? el("chat") : entry ? el("chat").querySelector(".publication") : null
    if(target) target.scrollIntoView({block:"start",behavior:"instant"})
    poll()
  } else if(restoring || url.searchParams.get("view")==="chat") {
    const savedPrompt=entryDraft || sessionStorage.getItem("message."+id) || ""
    document.getElementById("newChat").click()
    const input=document.getElementById("prompt")
    input.value=savedPrompt
    input.dispatchEvent(new Event("input",{bubbles:true}))
    input.blur()
  }
}catch(e){if(host.hidden)notice(e.message);else report(e)}
finally {document.documentElement.classList.remove("entering-thread")}
