import { useState, useEffect, useCallback } from 'react'
import SidebarHeader from '../components/SidebarHeader.jsx'
import TabNav from '../components/TabNav.jsx'
import NotesTab from '../tabs/NotesTab.jsx'
import OutlineTab from '../tabs/OutlineTab.jsx'
import AiTutorTab from '../tabs/AiTutorTab.jsx'
import PdfTab from '../tabs/PdfTab.jsx'

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState('notes')
  const [videoUrl, setVideoUrl] = useState(null)
  const [videoTitle, setVideoTitle] = useState(null)
  const [videoDuration, setVideoDuration] = useState(null)
  const [status, setStatus] = useState('idle')

  // Re-mount tabs when the video changes so old data is cleared
  const [videoKey, setVideoKey] = useState(0)

  // Send close signal to content script
  const handleClose = useCallback(() => {
    window.parent.postMessage({ type: 'STUDYLENS_CLOSE' }, '*')
  }, [])

  // Listen for video URL messages from content script
  useEffect(() => {
    function handleMessage(event) {
      if (event.data?.type !== 'STUDYLENS_VIDEO_URL') return

      const { url, title, duration } = event.data

      // If the video actually changed, bump the key to reset all tab state
      setVideoUrl(prev => {
        if (prev !== url) {
          setVideoKey(k => k + 1)
        }
        return url || null
      })

      setVideoTitle(title || null)
      setVideoDuration(duration || null)
      setStatus(url ? 'ready' : 'idle')
    }

    window.addEventListener('message', handleMessage)

    // Ask content script for the current URL on mount
    window.parent.postMessage({ type: 'STUDYLENS_REQUEST_URL' }, '*')

    return () => window.removeEventListener('message', handleMessage)
  }, [])

  return (
    <div
      className="flex flex-col w-full h-screen bg-surface-900 text-slate-200 overflow-hidden"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* Header — with close button */}
      <SidebarHeader
        videoTitle={videoTitle}
        duration={videoDuration}
        status={status}
        onClose={handleClose}
      />

      {/* Tab navigation */}
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab content — keyed on videoKey so all tabs reset on video change */}
      <div key={videoKey} className="flex-1 min-h-0 overflow-hidden relative">
        {[
          { id: 'notes',   El: NotesTab },
          { id: 'outline', El: OutlineTab },
          { id: 'tutor',   El: AiTutorTab },
          { id: 'pdf',     El: PdfTab },
        ].map(({ id, El }) => (
          <div
            key={id}
            className={`absolute inset-0 transition-all duration-300 overflow-hidden ${
              activeTab === id
                ? 'opacity-100 translate-x-0 pointer-events-auto'
                : 'opacity-0 translate-x-4 pointer-events-none'
            }`}
          >
            <div className="h-full overflow-y-auto">
              <El videoUrl={videoUrl} />
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex-shrink-0 px-4 py-2 border-t border-surface-600/30 flex items-center justify-between">
        <span className="text-[10px] text-slate-600 font-medium">StudyLens AI · v1.0</span>
        <div className="flex items-center gap-1 text-[10px] text-slate-600">
          <span>Powered by</span>
          <span className="text-slate-500 font-medium">Gemini</span>
        </div>
      </div>
    </div>
  )
}
