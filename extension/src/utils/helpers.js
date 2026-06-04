/**
 * Extract YouTube video ID from any valid YouTube URL format
 */
export function extractVideoId(url) {
  const patterns = [
    /(?:v=|\/embed\/|youtu\.be\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

/**
 * Convert seconds to MM:SS display format
 */
export function formatTimestamp(seconds) {
  const s = Math.floor(seconds)
  const m = Math.floor(s / 60)
  const remaining = s % 60
  return `${m}:${String(remaining).padStart(2, '0')}`
}

/**
 * Jump to a timestamp in the YouTube player
 */
export function seekToTimestamp(seconds) {
  const video = document.querySelector('video')
  if (video) {
    video.currentTime = seconds
    video.play()
  }
}

/**
 * Get current YouTube URL in tab
 */
export function getCurrentYouTubeUrl() {
  return window.location.href
}

/**
 * Check if current URL is a YouTube watch page
 */
export function isYouTubeWatchPage(url) {
  return /youtube\.com\/watch/.test(url)
}

/**
 * Get video duration from the player
 */
export function getVideoDuration() {
  const video = document.querySelector('video')
  if (!video || !video.duration) return null
  const total = Math.floor(video.duration)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

/**
 * Get video title from the page
 */
export function getVideoTitle() {
  return (
    document.querySelector('h1.ytd-video-primary-info-renderer')?.textContent?.trim() ||
    document.querySelector('yt-formatted-string.ytd-video-primary-info-renderer')?.textContent?.trim() ||
    document.title.replace(' - YouTube', '').trim() ||
    'YouTube Lecture'
  )
}

/**
 * Debounce utility
 */
export function debounce(fn, ms) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }
}

/**
 * Download a blob as a file
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
