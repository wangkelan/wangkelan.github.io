import {blankJob, catalog, choices, jdText, nextTurn, resume} from "./example-rules.js";

const database = new Promise((resolve, reject) => {
  const open = indexedDB.open("xmatrix-product-experience", 1);
  open.onupgradeneeded = () => open.result.createObjectStore("threads", {keyPath:"id"});
  open.onsuccess = () => resolve(open.result);
  open.onerror = () => reject(open.error);
});
const check = (ok, status, message) => {
  if (!ok) throw Object.assign(new Error(message), {status});
};
const message = (role, text) => role==="user" ? {role,text,sent_at:new Date().toISOString()} : {role,text};

function snapshot(state) {
  const {created, readyAt, lastRequest, noteIds, ...publicState} = state;
  return publicState;
}
function create(id, jd) {
  if (jd !== undefined) check(typeof jd === "string" && jd.trim() && jd.length <= 30000,422,"请提供已发布的岗位描述，最多 30000 字。");
  const selected = jd === catalog.role ? catalog.directions.slice(0,3) : [];
  const state = {id, created:Date.now(), published_jd:jd || "", phase:jd ? "editing" : "intake",
    selected, draft_text:selected.join("\n"), revision:0, samples:[], notes:[], noteIds:[]};
  if (!jd) Object.assign(state,{job:blankJob(), messages:[], published_at:null, suggestions:choices(blankJob())});
  return state;
}
function createCase(id, entry, preference, material) {
  check(["draft","review"].includes(entry) && typeof preference==="string" && preference.length<=300,422,"无法打开这个案例入口。");
  const state=create(id);
  Object.assign(state.job,material.job);
  if (entry==="review") {
    state.published_at=new Date().toISOString().slice(0,19).replace("T"," ");
    state.published_jd=jdText(state.job);
    state.suggestions=material.directions;
    state.selected=material.directions;
    state.draft_text=material.directions.join("\n");
    state.phase="reviewing";
    state.samples=material.samples.map((resume,index)=>({index,status:"ready",mode:"portfolio",resume,verdict:null,reason:""}));
  } else {
    if (preference.trim()) {
      state.job.description+="\n\n补充要求\n"+preference.trim();
      state.messages.push(message("user",preference.trim()));
    }
    state.messages.push(message("assistant","职位草稿已准备好。核对或修改后即可发布。"));
    state.phase="job_draft";
    state.suggestions=choices(state.job);
  }
  return state;
}
function updateJob(state, action, body, records) {
  check(state.job,404,"找不到这个职位对话。");
  check(typeof body.request_id === "string" && body.request_id.length > 0 && body.request_id.length <= 80,422,"需要请求编号。");
  if (state.lastRequest === body.request_id || (action === "publish" && state.published_at)) return;
  check(!state.published_at && state.revision === body.revision,409,"岗位信息已更新。");
  if (action === "message") {
    const text = body.text?.trim();
    check(text && text.length <= 4000,422,"请用 1–4000 字描述招聘需求。");
    state.messages.push(message("user",text));
    const previousTitle=state.job.title, previousPhase=state.phase;
    let reply;
    if (state.phase === "duplicate" && /再发|新增|另发|确认新建|是的|同名新/.test(text)) {
      state.phase = "job_draft";
      reply = "已按新职位准备。请核对公司名称和实际办公地址。";
    } else {
      [state.phase,reply] = nextTurn(state);
      const duplicates = records.filter(r=>r.published_at && r.job.title === state.job.title).length;
      if (duplicates && state.job.title && (state.job.title!==previousTitle || previousPhase==="duplicate" || (state.phase==="job_draft" && previousPhase==="intake"))) {
        state.phase="duplicate";
        reply="已有 "+duplicates+" 个同名的「"+state.job.title+"」岗位。你是想再发一个同名职位，还是修改这次的职位名称？"+(state.job.company?"":" 也请确认这次使用的公司名称。");
      }
    }
    state.messages.push(message("assistant",reply));
  } else if (action === "copy") {
    check(state.phase === "intake",409,"请在新对话中复制职位。");
    const source = records.find(r=>r.id === body.source && r.published_at);
    check(source,404,"原岗位不存在或还未发布。");
    state.job = {...source.job};
    state.messages = [message("user","复制「"+state.job.title+"」的 JD。"),message("assistant","已复制岗位信息。你可以修改名称和招聘要求，核对后再发布。")];
    state.phase="job_draft";
  } else if (action === "cancel") {
    check(state.phase === "job_draft",409,"这张发布卡片已更新。");
    state.phase="intake";
    state.messages.push(message("assistant","已取消本次发布。岗位草稿已保留，可以继续修改。"));
  } else {
    check(state.phase === "job_draft" && body.fields && typeof body.fields === "object",422,"请先说明招聘需求，再核对职位草稿。");
    for (const [key,value] of Object.entries(body.fields)) {
      check(Object.hasOwn(catalog.fields,key) && typeof value==="string" && value.length<=(key==="description"?12000:180),422,"请检查职位字段。");
      state.job[key]=value.trim();
    }
    if (action === "publish") {
      check(state.job.title && state.job.description,422,"请填写职位名称和 JD 正文，正文最多 12000 字。");
      state.published_jd=jdText(state.job);
      state.published_at=new Date().toISOString().slice(0,19).replace("T"," ");
      state.selected=choices(state.job).slice(0,3);
      state.draft_text=state.selected.join("\n");
      state.phase="editing";
    }
  }
  state.suggestions=choices(state.job);
  state.lastRequest=body.request_id;
  state.revision++;
}
function update(state, action, body, records) {
  if (["message","job-draft","publish","copy","cancel"].includes(action)) return updateJob(state,action,body,records);
  if (action === "note") {
    check(["editing","reviewing","completed"].includes(state.phase),409,"请先发布岗位。");
    check(body.request_id && body.text?.trim() && body.text.trim().length<=4000,422,"消息需为 1–4000 字。");
    if (!state.noteIds.includes(body.request_id)) {
      state.notes.push(message("user",body.text.trim()));
      state.noteIds.push(body.request_id);
    }
    return;
  }
  if (action === "draft" || action === "submit") {
    check(Array.isArray(body.selected) && body.selected.length<=5 && body.selected.every(s=>typeof s==="string" && s.trim() && s.length<=500),422,"最多点选五个建议方向。");
    check(typeof body.draft_text==="string" && body.draft_text.length<=12000,422,"草稿必须是文本，最多 12000 字。");
    const phase=action==="submit"?"reviewing":"editing";
    if (state.phase===phase && JSON.stringify(state.selected)===JSON.stringify(body.selected) && state.draft_text===body.draft_text) return;
    check(state.phase==="editing" && state.revision===body.revision,409,"草稿已在其他窗口更新，请重新读取。");
    if (action==="submit") {
      const count=body.draft_text.split(/\r?\n/).filter(s=>s.trim()).length;
      check(count>=1 && count<=5,422,"请填写一至五项，每行一项。超过五项时请先合并或删除。");
      check(state.job || state.published_jd===catalog.role,422,"离线体验请使用示例岗位。");
      state.samples=[0,1,2].map(index=>({index,status:"pending",mode:state.job?"template":"example",resume:null,verdict:null,reason:""}));
      state.readyAt=Date.now();
    }
    Object.assign(state,{phase,selected:body.selected,draft_text:body.draft_text,revision:state.revision+1});
    return;
  }
  check(action==="decision" || action==="retry",404,"接口不存在。");
  const sample=state.samples[body.index];
  check(sample && Number.isInteger(body.index),409,"请先提交方向。");
  if (action==="retry") {
    if (sample.status==="failed") sample.status="pending";
    return;
  }
  const reason=body.reason ?? "";
  check(["合适","可能合适","不合适"].includes(body.verdict) && typeof reason==="string" && reason.length<=3000,422,"请检查判断和原因。");
  if (sample.verdict===body.verdict && sample.reason===reason) return;
  check(state.phase==="reviewing" && sample.status==="ready" && state.revision===body.revision,409,"这份判断的状态已变化，请重新读取。");
  sample.verdict=body.verdict;
  sample.reason=reason;
  if (state.samples.every(s=>s.verdict)) state.phase="completed";
  state.revision++;
}
function dispatch(path, options, body, material, records, store) {
  if (path==="/api/threads") return records.filter(s=>s.job && (s.messages.length || s.published_at)).sort((a,b)=>b.created-a.created)
    .map(s=>({id:s.id,title:s.job.title || s.messages[0]?.text || "新招聘对话",published:s.published_at,phase:s.phase,
      case_review:s.samples.some(sample=>sample.mode==="portfolio")}));
  if (path==="/api/published-jobs") return records.filter(s=>s.published_at).sort((a,b)=>b.published_at.localeCompare(a.published_at) || b.created-a.created).map(s=>({id:s.id,title:s.job.title}));
  const match=path.match(/^\/api\/calibrations\/([\da-f-]{36})(?:\/([a-z-]+))?$/i);
  check(match,404,"接口不存在。");
  const [,id,action]=match, writing=options.method==="PUT";
  let state=records.find(r=>r.id===id);
  if (!state && writing && !action) state=material ? createCase(id,body.case_entry,body.preference ?? "",material) : create(id,body.published_jd);
  check(state,404,"找不到这次校准。");
  for (const sample of state.samples) {
    if (sample.status==="pending" && Date.now() >= state.readyAt+(sample.index+1)*280) {
      sample.resume=state.job ? resume(state.job,state.draft_text,sample.index) : {...catalog.samples[sample.index], basics:"7年经验 · 本科 · 北京 · 期望 30–35K"};
      sample.status="ready";
    }
  }
  if (action) {
    check(writing,405,"请求方式无效。");
    update(state,action,body,records);
  }
  store.put(state);
  return snapshot(state);
}
export async function request(path, options={}) {
  if (path==="/api/demo") return Response.json({mode:"example",published_jd:catalog.role,directions:catalog.directions});
  try {
    const db=await database;
    const body=options.body ? JSON.parse(options.body) : {};
    const material=Object.hasOwn(body,"case_entry") ? await (await fetch(new URL("./portfolio-case.json",import.meta.url))).json() : null;
    const result=await new Promise((resolve,reject)=>{
      const tx=db.transaction("threads","readwrite");
      const store=tx.objectStore("threads");
      const read=store.getAll();
      let result, problem;
      read.onsuccess=()=>{
        try { result=dispatch(path,options,body,material,read.result,store); }
        catch (error) {problem=error;tx.abort();}
      };
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(problem || tx.error);
      tx.onerror=()=>reject(problem || tx.error);
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({error:error.status?error.message:"浏览器无法保存这次体验，请检查当前站点的存储权限。"}, {status:error.status||503});
  }
}
