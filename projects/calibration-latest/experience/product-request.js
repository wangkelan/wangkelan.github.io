// The original UI uses the native API in local preview. A static portfolio
// keeps the same API contract and stores demo conversations in this browser.
const sharedPreview = location.pathname.startsWith("/projects/super-agent/product/") && location.hostname==="127.0.0.1";
const localService = sharedPreview ? location.origin : "http://127.0.0.1:18771";
const isLocalPreview = sharedPreview || location.origin === "http://127.0.0.1:8771";
const transport = (async () => {
  if (isLocalPreview) {
    try {
      const health = await fetch(localService + "/portfolio-health", {signal: AbortSignal.timeout(900)});
      if (health.ok && (await health.text()) === "xmatrix-calibration") {
        return (path, options) => fetch(localService + path, options);
      }
    } catch { /* A standalone static preview can run without Python. */ }
  }
  return (await import("./browser-service.js")).request;
})();

export async function productRequest(path, options) {
  return (await transport)(path, options);
}
