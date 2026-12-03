// Offline edition of the original jobs.py / intake.py example mode.
// The labels, evidence rows and authored resumes are exported from that product.
export const catalog = await (await fetch(new URL("./catalog.json", import.meta.url))).json();
export const blankJob = () => Object.fromEntries(Object.keys(catalog.fields).map(k => [k, ""]));
const {QA, PRODUCT, TECH, GENERAL} = catalog.banks;
function bank(job) {
  const text = job.title + " " + job.description;
  if (/测试|pytest|JMeter|Selenium/i.test(text)) return QA;
  if (/产品|设计|体验|运营/.test(text)) return PRODUCT;
  return /开发|工程师|全栈|后端|前端/.test(text) ? TECH : GENERAL;
}
export function choices(job) {
  const mentioned = ([label]) => [label.split("：")[0], ...label.matchAll(/[a-z]{2,}/gi)].some(term =>
    job.description.toLowerCase().includes(String(term).toLowerCase()));
  const rows = [...bank(job)].sort((a,b) => Number(mentioned(b)) - Number(mentioned(a)));
  return [...new Set([...rows, ...GENERAL].map(row => row[0]))];
}
export function jdText(job) {
  return Object.keys(catalog.fields).filter(k => job[k]).map(k => catalog.fields[k] + "：" + job[k]).join("\n");
}
function parse(text, original) {
  const job = {...original};
  for (const [k, pattern] of Object.entries(catalog.patterns)) {
    const m = text.match(new RegExp(pattern));
    if (m) job[k] = m[1];
  }
  for (const [k, label] of Object.entries(catalog.fields)) {
    const m = text.match(new RegExp(label + "\\s*[：:]\\s*([^，。；\\n]+)"));
    if (m) job[k] = m[1].trim();
  }
  const cleaned = text.replaceAll("**", "");
  const heading = cleaned.match(/(?:^|[：:])\s*#\s+([^\n]+)/);
  if (heading) {
    job.title = heading[1].trim();
    job.description = text.slice(text.indexOf("#")).trim();
  }
  for (const [key, re] of [["company", /公司名称\s*[：:]\s*([^\n。；]+)/],
    ["address", /(?:实际办公地址|办公地址|工作地址|工作地点)\s*[：:]\s*([^\n。；]+)/]]) {
    const m = cleaned.match(re);
    if (m) job[key] = m[1].trim();
  }
  const salary = cleaned.match(/(\d{4,6})\s*[-–~至]\s*(\d{4,6})\s*元/);
  if (salary) job.salary = Number(salary[1])/1000 + "K–" + Number(salary[2])/1000 + "K";
  if (cleaned.includes("无工作经验要求")) job.experience = "经验不限";
  const education = cleaned.match(/(?:初中|高中|中专|大专|本科|硕士|博士)及以上/);
  if (education) job.education = education[0];
  if (!job.title) {
    const found = text.match(/(?:招聘|招)\s*(?:一?个|一名|一位|\d+名|位|名)?\s*([^，,。；\n]{2,40})/);
    const title = (found?.[1] || text.split(/[，,。；\n]/)[0]).trim().replace(/^[ ：:。]+|[ ：:。]+$/g,"")
      .replace(/^(?:我想|请帮我|帮我)?(?:发布|找|发)(?:一个|个|一份)?/,"").trim()
      .replace(/^(?:在)?(?:成都|北京|上海|深圳|广州|杭州)(?:招聘|招)?/,"");
    if (title.length > 1 && title.length <= 32 && !/JD|职位描述|岗位描述|发个|想发|想招|^(新?职位|新?岗位|招聘需求|招聘信息|招聘|人)$/i.test(title)) job.title = title;
  }
  return job;
}
export function nextTurn(state) {
  const text = state.messages.at(-1).text;
  const users = state.messages.filter(m => m.role === "user");
  if (state.phase === "intake" && !state.job.title && ["帮我发布一个新岗位","发布一个新岗位","我想发一个 jd","发一个jd","发布新职位"].includes(text.replace(/[！!。]+$/,"").toLowerCase())) {
    return ["intake","好的，我来帮你发布新岗位。请告诉我这个职位的基本信息：\n\n· 职位名称与所属团队或部门\n· 工作地点\n· 薪资范围\n· 经验与学历要求\n· 主要职责\n· 技能要求或技术栈\n· 公司背景简介\n· 招聘人数等补充要求\n\n你可以一次发给我，也可以直接贴已有的 JD。起草后先给你确认，再发布。"];
  }
  const job = state.job = parse(text, state.job);
  if (job.title && job.description && text.includes("#")) return ["job_draft","职位信息已整理好，请在发布面板核对办公地点和任职要求。"];
  if (!job.title) return ["intake","你想招什么岗位？这个人入职后最需要解决什么问题？"];
  if (users.length === 1 && !/负责|任职要求|岗位职责|熟悉/.test(text)) return ["intake","这位" + job.title + "入职后，你最希望他先解决什么问题？"];
  if (users.length === 2 && !/必须|熟悉|需要|要求|优先|直接出稿/.test(text)) return ["intake","看简历时，哪段具体经历最能证明对方做过这件事？有哪些条件可以放宽？"];
  if (job.description && !job.description.includes(text)) job.description += "\n" + text;
  const details = state.messages.slice(2).filter(m => m.role === "user");
  if (!job.description && details.length >= 2) job.description = "岗位职责\n" + details.at(-2).text + "\n\n任职要求\n" + details.at(-1).text;
  if (!job.description) {
    const parts = users.map(m=>m.text).filter(t=>/负责|熟悉|要求|掌握|经验|擅长|需要|优先|精通|完成/.test(t)).join("。").split(/[，,。；;\n]/).map(s=>s.trim());
    const duties = parts.filter(s=>/负责|承担|牵头|搭建|交付/.test(s));
    let requirements = parts.filter(s=>/熟悉|掌握|能够|独立|优先|擅长|需要|精通/.test(s) && !duties.includes(s));
    if (!duties.length) duties.push("负责" + job.title + "相关工作，明确项目目标，推进实施并跟进交付质量");
    if (!requirements.length) requirements = [job.experience && job.experience+"相关工作经验", job.education && job.education+"学历"].filter(Boolean);
    job.description = "岗位职责\n" + duties.join("；\n") + "。" + (requirements.length ? "\n\n任职要求\n" + requirements.join("；\n") + "。" : "");
  }
  return ["job_draft","我整理了一版职位草稿。你可以继续补充，或核对后确认发布。"];
}
export function resume(job, draft, index) {
  const rows = bank(job);
  const selected = draft.split("\n").map(s=>s.trim()).filter(Boolean);
  const focus = selected[index % selected.length].split("：")[0];
  const lookup = key => [...rows,...GENERAL].find(r=>r[0].split("：")[0] === key);
  const known = lookup(focus);
  const evidence = known ? known[index+1] : [
    "围绕「"+focus+"」参与需求梳理与验收，具体方案由项目负责人确定",
    "独立承担「"+focus+"」相关模块，整理并跟踪验收问题",
    "负责「"+focus+"」的方案评审、跨团队实施和上线复盘"][index];
  const other = rows.filter(r=>r!==known).slice(0,2);
  const facts = other.map(r=>r[2]);
  facts.splice(index,0,evidence);
  const secondary = selected.slice(3).map(s=>{const key=s.split("：")[0];return lookup(key)?.[2] || "参与「"+key+"」相关任务的实施与验收";});
  const role = ["禾川科技","青序技术","知禾软件"][index]+" · "+job.title;
  return {name:["周亦宁","沈知远","林初禾"][index], role,
    basics:[job.experience,job.education,job.city,job.salary].filter(Boolean).join(" · ") || job.title,
    facts, reasons:facts.map(s=>s.split("，")[0]), project:[...facts,...secondary].join("；")+"。",
    jobs:["上一段经历 · 项目组成员，参与交付与验收。","最近经历 · "+role+"。"+evidence+"。"],
    skills:other.map(r=>r[0].split("：")[0]).join("、"), education:job.education || "学历信息未提供"};
}
