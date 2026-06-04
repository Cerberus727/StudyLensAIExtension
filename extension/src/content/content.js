/**
 * StudyLens AI — Content Script
 * Runs once per page. YouTube SPA navigation is handled via
 * the yt-navigate-finish event (YouTube's own navigation hook).
 */

const SIDEBAR_WIDTH = '400px'
const SIDEBAR_ID = 'studylens-sidebar-container'
const TOGGLE_BTN_ID = 'studylens-toggle-btn'

let sidebarVisible = false

// ── Styles ───────────────────────────────────────────────────
function injectStyles() {
  if (document.getElementById('studylens-styles')) return
  const s = document.createElement('style')
  s.id = 'studylens-styles'
  s.textContent = `
    #${SIDEBAR_ID} {
      position: fixed; top: 56px; right: 0;
      width: ${SIDEBAR_WIDTH}; height: calc(100vh - 56px);
      z-index: 9999; background: #0f0f1a;
      transform: translateX(100%);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      border-left: 1px solid rgba(139,92,246,0.2);
      box-shadow: -8px 0 32px rgba(0,0,0,0.5);
    }
    #${SIDEBAR_ID}.visible { transform: translateX(0); }
    #${SIDEBAR_ID} iframe { width:100%; height:100%; border:none; display:block; }
    #${TOGGLE_BTN_ID} {
      position: fixed; top: 50%; right: 0;
      transform: translateY(-50%);
      z-index: 10000;
      background: linear-gradient(135deg,#7c3aed,#6d28d9);
      border: none; border-radius: 10px 0 0 10px;
      padding: 14px 10px; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: -4px 0 20px rgba(124,58,237,0.5);
      transition: all 0.2s ease; color: white;
      font-family: Inter, sans-serif; writing-mode: vertical-rl;
      font-size: 11px; font-weight: 600; letter-spacing: 0.05em;
      gap: 8px; text-orientation: mixed;
    }
    #${TOGGLE_BTN_ID}:hover {
      padding-left: 14px;
      background: linear-gradient(135deg,#8b5cf6,#7c3aed);
      box-shadow: -6px 0 28px rgba(124,58,237,0.7);
    }
    #${TOGGLE_BTN_ID}.open { right: ${SIDEBAR_WIDTH}; }
  `
  document.head.appendChild(s)
}

// ── Element getters ──────────────────────────────────────────
function getSidebar() { return document.getElementById(SIDEBAR_ID) }
function getToggleBtn() { return document.getElementById(TOGGLE_BTN_ID) }
function getIframe() { return getSidebar()?.querySelector('iframe') }

// ── Create elements once ─────────────────────────────────────
function ensureElements() {
  injectStyles()

  if (!getSidebar()) {
    const div = document.createElement('div')
    div.id = SIDEBAR_ID
    const iframe = document.createElement('iframe')
    iframe.src = chrome.runtime.getURL('sidebar.html')
    iframe.allow = 'clipboard-write'
    iframe.title = 'StudyLens AI'
    div.appendChild(iframe)
    document.body.appendChild(div)
  }

  if (!getToggleBtn()) {
    const btn = document.createElement('button')
    btn.id = TOGGLE_BTN_ID
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
      </svg>
      <span>StudyLens</span>`
    btn.style.writingMode = 'vertical-rl'
    btn.addEventListener('click', toggleSidebar)
    document.body.appendChild(btn)
  }
}

// ── Sidebar control ──────────────────────────────────────────
function openSidebar() {
  ensureElements()
  sidebarVisible = true
  getSidebar().classList.add('visible')
  getToggleBtn().classList.add('open')
  getToggleBtn().title = 'Close StudyLens AI'
  // Send URL now, and retry after iframe finishes loading
  sendUrl()
  setTimeout(sendUrl, 1000)
  setTimeout(sendUrl, 3000)
}

function closeSidebar() {
  sidebarVisible = false
  getSidebar()?.classList.remove('visible')
  const btn = getToggleBtn()
  if (btn) { btn.classList.remove('open'); btn.title = 'Open StudyLens AI' }
}

function toggleSidebar() {
  sidebarVisible ? closeSidebar() : openSidebar()
}

// ── Video URL helpers ────────────────────────────────────────
function getVideoTitle() {
  return (
    document.querySelector('h1.ytd-video-primary-info-renderer')?.textContent?.trim() ||
    document.querySelector('yt-formatted-string.ytd-video-primary-info-renderer')?.textContent?.trim() ||
    document.title.replace(' - YouTube', '').trim() ||
    'YouTube Lecture'
  )
}

function getVideoDuration() {
  const v = document.querySelector('video')
  if (!v?.duration || isNaN(v.duration)) return null
  const t = Math.floor(v.duration)
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60
  return h > 0
    ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
    : `${m}:${String(s).padStart(2,'0')}`
}

function sendUrl() {
  const iframe = getIframe()
  if (!iframe?.contentWindow) return
  try {
    iframe.contentWindow.postMessage({
      type: 'STUDYLENS_VIDEO_URL',
      url: location.href,
      title: getVideoTitle(),
      duration: getVideoDuration(),
    }, '*')
  } catch (_) {}
}

// ── Message listener (added once) ───────────────────────────
window.addEventListener('message', (e) => {
  const { type, seconds, dataUrl, filename } = e.data || {}

  if (type === 'STUDYLENS_REQUEST_URL') sendUrl()

  if (type === 'STUDYLENS_CLOSE') closeSidebar()

  if (type === 'STUDYLENS_SEEK') {
    const v = document.querySelector('video')
    if (v) { v.currentTime = seconds; v.play() }
  }

  if (type === 'STUDYLENS_DOWNLOAD' && dataUrl && filename) {
    const a = document.createElement('a')
    a.href = dataUrl; a.download = filename
    document.body.appendChild(a); a.click(); document.body.removeChild(a)
  }
})

// ── YouTube SPA navigation ───────────────────────────────────
// yt-navigate-finish fires ONCE after YouTube finishes loading a new video.
// Much more reliable than MutationObserver for this use case.
window.addEventListener('yt-navigate-finish', () => {
  if (!/youtube\.com\/watch/.test(location.href)) return
  ensureElements()
  // If sidebar is open, send the new video URL
  if (sidebarVisible) {
    sendUrl()
    setTimeout(sendUrl, 1500)
  }
})

// ── Boot ─────────────────────────────────────────────────────
function boot() {
  if (!/youtube\.com\/watch/.test(location.href)) return
  ensureElements()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 500))
} else {
  setTimeout(boot, 500)
}
