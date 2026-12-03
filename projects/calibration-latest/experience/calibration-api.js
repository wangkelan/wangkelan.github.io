import { productRequest } from "./product-request.js"
// Pass the saved calibration UUID when reopening an existing job.
export function calibrationApi(id, origin = "") {
  const path = origin + "/api/calibrations/" + encodeURIComponent(id)

  async function request(action = "", body) {
    const options = body === undefined ? {} : {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }
    const response = await productRequest(path + action, options)
    const data = await response.json()
    if (!response.ok) {
      const error = new Error(data.error)
      error.status = response.status
      throw error
    }
    return data
  }

  return {
    open: published_jd => request("", { published_jd }),
    openCase: (case_entry, preference) => request("", {case_entry, preference}),
    restore: () => request(),
    jobAction: (action,revision,values) => request("/"+action,{revision,request_id:crypto.randomUUID(),...values}),
    save: (revision, selected, draft_text) =>
      request("/draft", { revision, selected, draft_text }),
    submit: (revision, selected, draft_text) =>
      request("/submit", { revision, selected, draft_text }),
    decide: (revision, index, verdict, reason = "") =>
      request("/decision", { revision, index, verdict, reason }),
    retry: index => request("/retry", { index })
  }
}
