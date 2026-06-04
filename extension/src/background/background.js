// Minimal service worker — no re-injection.
// The manifest content_scripts handles injection on page load.
// Re-injecting on tab update causes duplicate listeners on SPA navigation.
chrome.runtime.onInstalled.addListener(() => {
  console.log('[StudyLens] Installed.')
})
