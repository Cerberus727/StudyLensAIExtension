import { useState } from 'react'
import { OutlineSkeleton, ErrorCard, EmptyState } from '../components/ui.jsx'
import { generateOutline } from '../services/api.js'

/**
 * A single timeline item with timestamp chip
 */
function TimelineItem({ item, index, onSeek }) {
  const handleClick = () => {
    // Post message to content script to seek
    window.parent.postMessage(
      { type: 'STUDYLENS_SEEK', seconds: item.timestamp },
      '*'
    )
    onSeek?.(item.timestamp)
  }

  return (
    <button
      onClick={handleClick}
      className="timeline-item w-full text-left group animate-fade-up"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      {/* Left timeline line */}
      <div className="flex flex-col items-center flex-shrink-0 self-stretch">
        <div className="timeline-dot group-hover:bg-brand-400 transition-colors" />
        {/* Vertical connector — hide for last item handled by CSS */}
        <div className="w-px flex-1 bg-surface-600/50 mt-1" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 pb-1">
        <div className="flex items-start gap-2 flex-wrap">
          <span className="font-mono text-[10px] font-semibold text-brand-400 bg-brand-900/30 border border-brand-800/40 px-2 py-0.5 rounded-md flex-shrink-0">
            {item.display_time}
          </span>
          <span className="text-sm text-slate-300 group-hover:text-white transition-colors leading-snug flex-1">
            {item.title}
          </span>
        </div>
      </div>
    </button>
  )
}

export default function OutlineTab({ videoUrl }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [generated, setGenerated] = useState(false)

  const handleGenerate = async () => {
    if (!videoUrl) return
    setLoading(true)
    setError(null)
    try {
      const result = await generateOutline(videoUrl)
      // Backend returns { outline: [...] } where outline may be a string or array
      const raw = result.outline
      const parsed = typeof raw === 'string' ? parseOutlineString(raw) : (Array.isArray(raw) ? raw : [])
      setItems(parsed)
      setGenerated(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Fallback: parse string like "00:00 Introduction\n03:08 Topic"
  function parseOutlineString(str) {
    return str.split('\n')
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const match = line.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/)
        if (!match) return null
        const [, time, title] = match
        const parts = time.split(':').map(Number)
        const seconds = parts.length === 3
          ? parts[0] * 3600 + parts[1] * 60 + parts[2]
          : parts[0] * 60 + parts[1]
        return { display_time: time, title, timestamp: seconds }
      })
      .filter(Boolean)
  }

  if (loading) return <OutlineSkeleton />

  if (error) return <ErrorCard message={error} onRetry={handleGenerate} />

  if (!generated) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-5 px-6 text-center py-12">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(79,70,229,0.15))', border: '1px solid rgba(139,92,246,0.2)' }}
        >
          <span className="text-3xl">🧭</span>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-200 mb-1">Video Outline</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Generate a clickable timeline of all topics covered in this lecture
          </p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={!videoUrl}
          className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Generate Outline
        </button>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon="🧭"
        title="No outline generated"
        description="The AI couldn't extract timestamps from this video"
      />
    )
  }

  return (
    <div className="flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="px-4 py-3 border-b border-surface-600/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-200">Lecture Timeline</span>
          <span className="badge">{items.length} sections</span>
        </div>
        <button
          onClick={handleGenerate}
          className="p-1.5 rounded-lg hover:bg-surface-600 text-slate-500 hover:text-slate-300 transition-colors"
          title="Regenerate"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>

      {/* Timeline */}
      <div className="px-4 py-3 flex flex-col">
        {items.map((item, i) => (
          <TimelineItem key={i} item={item} index={i} />
        ))}
      </div>
    </div>
  )
}
