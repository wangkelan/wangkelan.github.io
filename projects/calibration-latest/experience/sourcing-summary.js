// Evidence from the three authored work samples. Other jobs use their own resume facts.
const portfolioProfiles = {
  "沈嘉言": {
    experience: "做过企业 AI 应用的后端、跟过生产上线",
    verify: "请对方挑一个上线功能，讲清楚工具怎样接入、哪段 Agent 逻辑由本人实现"
  },
  "许致远": {
    experience: "亲自开发过工具调用、任务状态或失败重试模块",
    verify: "问清是谁决定服务怎么拆、本人负责哪些上线工作、出了故障由谁处理"
  },
  "周奕川": {
    experience: "把检索问答交付给业务用户，并自己动手做过多步工具调用",
    verify: "分别核实工作项目和个人项目里实现的功能，以及哪一部分真正交给用户使用"
  }
}

const profile = s => s.mode === "portfolio" ? portfolioProfiles[s.resume.name] : null
const excerpt = text => {
  const value = (text || "").trim()
  return value.length > 96 ? value.slice(0,95) + "…" : value
}

export function sourcingSummary(state) {
  const yes = state.samples.filter(s => s.verdict === "合适")
  const maybe = state.samples.filter(s => s.verdict === "可能合适")
  const no = state.samples.filter(s => s.verdict === "不合适")
  const directions = state.draft_text.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
  const paragraphs = []

  if (yes.length === 1 && profile(yes[0])) {
    paragraphs.push("我会以" + yes[0].resume.name + "的经历为参照，优先找" + profile(yes[0]).experience + "的工程师。")
  } else if (yes.length > 1 && yes.every(profile)) {
    const names = yes.map(s => s.resume.name).join("、")
    paragraphs.push("下一轮，我会优先找把 AI 功能交付给真实业务用户的工程师。你选中的" + names + "都有这段经历。我会重点看产品交给了谁、候选人亲自做了哪部分开发和上线工作。")
  } else if (yes.length) {
    const examples = yes.map(s => {
      const evidence = excerpt(s.resume.facts?.[0])
      return evidence ? s.resume.name + "的项目经历（" + evidence.replace(/[。；]$/, "") + "）" : s.resume.name + "的履历"
    })
    paragraphs.push("下一轮，我会参照" + examples.join("、") + "找有相近交付经验的人，并核实本人负责的部分。")
  } else {
    const startingPoint = directions.length ? "先按岗位要求核对「" + excerpt(directions[0]).replace(/[。；]$/, "") + "」" : "先按 JD 核对候选人的项目经历"
    paragraphs.push((maybe.length ? "这轮还没有可以直接推进的人选。我会" : "这三份都与你的预期有差距。下一轮我会换一批参考对象，") + startingPoint + "，再看具体项目能否证明这段经验。")
  }

  for (const sample of maybe) {
    const note = excerpt(sample.reason)
    const check = profile(sample)?.verify
    if (note) {
      const followUp = check && sample.resume.reasons?.includes(sample.reason)
        ? check : "请候选人围绕这一点举一个具体项目，说明自己的分工和结果"
      paragraphs.push("你把" + sample.resume.name + "列为「可能合适」，提到「" + note + "」。遇到类似人选，我会先" + followUp + "。")
    } else if (check) {
      paragraphs.push("遇到和" + sample.resume.name + "类似的人选，我会先" + check + "，再判断是否值得聊。")
    }
  }
  if (maybe.length && !maybe.some(s => s.reason || profile(s))) {
    paragraphs.push("对你暂时拿不准的经历，我会先核实候选人的具体分工、项目结果和能举出的例子。")
  }
  const objections = [...new Set(no.map(s => excerpt(s.reason)).filter(Boolean))]
  if (objections.length) {
    paragraphs.push("你判断不合适时提到" + objections.map(t => "「" + t + "」").join("、") + "。后续初筛会逐项对照这些反馈，遇到相同疑点会先标出来。")
  } else if (no.length === state.samples.length) {
    paragraphs.push("三份简历都跳过了理由。下一批人选具体要避开哪类经历，还需要你确认。")
  } else if (yes.length === state.samples.length && yes.every(profile)) {
    paragraphs.push("推荐前，我会把工作中上线的功能和个人 Demo 分开说明，并写清后端架构、部署和运维各由谁负责，方便你判断人选能否独立接手。")
  }
  if (yes.length && state.samples.every(profile) && directions.some(d => d.includes("早期创业公司"))) {
    paragraphs.push("你最初提到的小团队经验，这三份简历都没写清。我会在初聊时单独确认。")
  }
  return paragraphs
}
