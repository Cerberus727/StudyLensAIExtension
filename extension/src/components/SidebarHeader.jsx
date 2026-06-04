export default function SidebarHeader({ videoTitle, duration, status, onClose }) {
  const statusConfig = {
    idle: { label: 'Ready', dotClass: '' },
    loading: { label: 'Processing…', dotClass: 'processing' },
    ready: { label: 'Analysis Ready', dotClass: '' },
    error: { label: 'Error', dotClass: 'error' },
  }

  const { label, dotClass } = statusConfig[status] || statusConfig.idle

  return (
    <div className="px-4 pt-4 pb-3 border-b border-surface-600/50">
      {/* Brand Row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          {/* Logo Mark */}
          <div className="relative w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              boxShadow: '0 4px 16px rgba(124, 58, 237, 0.4)',
            }}
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            </svg>
            {/* Glow ring */}
            <div className="absolute inset-0 rounded-xl opacity-0 hover:opacity-100 transition-opacity"
              style={{ boxShadow: '0 0 0 2px rgba(139, 92, 246, 0.5)' }}
            />
          </div>
          <div>
            <h1 className="text-sm font-bold gradient-text leading-none">StudyLens AI</h1>
            <p className="text-[10px] text-slate-500 mt-0.5 font-medium">YouTube Lecture Assistant</p>
          </div>
        </div>

        {/* Right side: status badge + close button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-700 border border-surface-500">
            <span className={`status-dot ${dotClass}`} style={{ width: 6, height: 6, flexShrink: 0 }} />
            <span className="text-[10px] font-medium text-slate-400">{label}</span>
          </div>

          {/* Close button */}
          <button
            onClick={onClose}
            title="Close StudyLens"
            className="w-7 h-7 rounded-lg flex items-center justify-center
              text-slate-500 hover:text-slate-200 hover:bg-surface-600
              transition-all duration-150 active:scale-90"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Video Info */}
      {videoTitle ? (
        <div className="glass-card px-3 py-2.5 mt-1">
          <div className="flex items-start gap-2">
            <div className="mt-0.5 flex-shrink-0">
              <svg className="w-3.5 h-3.5 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-200 truncate leading-snug">{videoTitle}</p>
              {duration && (
                <p className="text-[10px] text-slate-500 mt-0.5 font-mono">{duration}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card px-3 py-2.5 mt-1">
          <div className="flex items-center gap-2 text-slate-500">
            <svg className="w-3.5 h-3.5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <circle cx="12" cy="12" r="10" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
            </svg>
            <p className="text-xs text-slate-500">No video detected — open a YouTube lecture</p>
          </div>
        </div>
      )}
    </div>
  )
}
