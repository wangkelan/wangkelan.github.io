'use strict';

const openingPrompt = byId('openingPrompt');
const productEntry = location.origin === 'http://127.0.0.1:8771'
  ? new URL('http://127.0.0.1:8011/projects/super-agent/product/index.html?from=calibration')
  : new URL('experience/index.html', document.baseURI);
const reviewEntry = new URL(productEntry);
reviewEntry.searchParams.set('entry', 'review');
byId('endTrial').href = reviewEntry.href;
function updateEntryLabel() {
  byId('openTrial').textContent = openingPrompt.value.trim() ? '核对 JD' : '开始校准';
}
openingPrompt.addEventListener('input', updateEntryLabel);
window.addEventListener('pageshow', updateEntryLabel);
updateEntryLabel();

byId('caseChat').addEventListener('submit', event => {
  event.preventDefault();
  const destination = new URL(productEntry);
  const preference = openingPrompt.value.trim();
  destination.searchParams.set("entry", preference ? "draft" : "review");
  if (preference) destination.hash = new URLSearchParams({preference}).toString();
  window.location.assign(destination);
});
