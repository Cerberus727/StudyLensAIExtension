import { useState, useRef, useEffect, useCallback } from 'react'
import { clsx } from 'clsx'
import { TypingIndicator } from '../components/ui.jsx'
import MarkdownRenderer from '../components/MarkdownRenderer.jsx'
import { askLecture } from '../services/api.js'

const SUGGESTED_QUESTIONS = [
  'Give me an overview of this lecture',
  'What are the key concepts covered?',
  'Explain the most important idea in simple terms',
  'What should I focus on for exams?',
]

// ── Timestamp pill ────────────────────────────────────────────
function TimestampPill({ section }) {
  const handleClick = () => {
    window.parent.postMessage({ type: 'STUDYLENS_SEEK', seconds: section.timestamp }, '*')
  }
  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold
        bg-brand-900/40 text-brand-300 border border-brand-800/40
        hover:bg-brand-800/50 hover:border-brand-600/50 hover:text-white
        transition-all duration-150 active:scale-95"
    >
      <svg className="w-3 h-3 text-brand-400" fill="currentColor" viewBox="0 0 24 24">
        <path d="M8 5v14l11-7z" />
      </svg>
      {section.display_time}
      {section.title && (
        <span className="text-[10px] text-slate-500 font-normal ml-0.5 max-w-[80px] truncate">
          {section.title}
        </span>
      )}
    </button>
  )
}

// ── AI response section card ─────────────────────────────────
function ResponseSection({ icon, label, accentClass, bgClass, borderClass, children }) {
  return (
    <div className={clsx('rounded-xl p-3.5 mb-3 last:mb-0', bgClass, 'border', borderClass)}>
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-sm">{icon}</span>
        <span className={clsx('text-[10px] font-bold uppercase tracking-widest', accentClass)}>
          {label}
        </span>
      </div>
      {children}
    </div>
  )
}

// ── Structured AI message ─────────────────────────────────────
function AiMessage({ data }) {
  const { direct_answer, lecture_explanation, additional_context, covered_in_lecture, relevant_sections } = data

  return (
    <div className="msg-ai animate-fade-up px-0 py-0 bg-transparent border-none shadow-none">
      {/* Direct Answer */}
      <ResponseSection
        icon="🎯" label="Direct Answer"
        accentClass="text-brand-400"
        bgClass="bg-surface-700/50"
        borderClass="border-surface-500/40"
      >
        <MarkdownRenderer className="text-sm">{direct_answer}</MarkdownRenderer>
      </ResponseSection>

      {/* Lecture Explanation */}
      {lecture_explanation && (
        <ResponseSection
          icon="📖" label="From the Lecture"
          accentClass="text-indigo-400"
          bgClass="bg-indigo-900/10"
          borderClass="border-indigo-800/30"
        >
          <MarkdownRenderer className="text-xs">{lecture_explanation}</MarkdownRenderer>
        </ResponseSection>
      )}

      {/* Additional Context */}
      {additional_context && (
        <ResponseSection
          icon="💡" label="Additional Context"
          accentClass="text-amber-400"
          bgClass="bg-amber-900/10"
          borderClass="border-amber-800/20"
        >
          <MarkdownRenderer className="text-xs">{additional_context}</MarkdownRenderer>
        </ResponseSection>
      )}

      {/* Covered in lecture badge */}
      {covered_in_lecture !== undefined && (
        <div className="mb-3">
          <span className={clsx(
            'inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full',
            covered_in_lecture
              ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-800/40'
              : 'bg-amber-900/30 text-amber-400 border border-amber-800/40'
          )}>
            <span className={clsx('w-1.5 h-1.5 rounded-full', covered_in_lecture ? 'bg-emerald-400' : 'bg-amber-400')} />
            {covered_in_lecture ? 'Covered in this lecture' : 'Not directly in this lecture'}
          </span>
        </div>
      )}

      {/* Relevant Sections */}
      {relevant_sections?.length > 0 && (
        <div className="rounded-xl p-3 bg-surface-700/30 border border-surface-500/30">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-sm">📍</span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Jump to</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {relevant_sections.map((s, i) => <TimestampPill key={i} section={s} />)}
          </div>
        </div>
      )}
    </div>
  )
}

// ── User bubble ───────────────────────────────────────────────
function UserMessage({ text }) {
  return (
    <div className="flex justify-end animate-slide-in">
      <div className="msg-user max-w-[88%]">{text}</div>
    </div>
  )
}

// ── AI Tutor Tab ──────────────────────────────────────────────
export default function AiTutorTab({ videoUrl }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [input])

  const send = useCallback(async (question) => {
    const q = (question || input).trim()
    if (!q || !videoUrl || loading) return
    setInput('')
    setError(null)
    setMessages(prev => [...prev, { type: 'user', text: q }])
    setLoading(true)
    try {
      const result = await askLecture(videoUrl, q)
      setMessages(prev => [...prev, { type: 'ai', data: result }])
    } catch (err) {
      setError(err.message)
      setMessages(prev => prev.slice(0, -1))
    } finally {
      setLoading(false)
    }
  }, [input, videoUrl, loading])

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() }
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-4 min-h-0">

        {/* Welcome */}
        {messages.length === 0 && !loading && (
          <div className="flex flex-col items-center gap-4 py-6 animate-fade-up">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.15),rgba(79,70,229,0.15))', border: '1px solid rgba(139,92,246,0.2)' }}
            >
              <span className="text-2xl">🎓</span>
            </div>
            <div className="text-center">
              <h3 className="text-sm font-semibold text-slate-200 mb-1">AI Lecture Tutor</h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-[200px]">
                Ask anything about this lecture — I'll answer using the video content
              </p>
            </div>
            {videoUrl && (
              <div className="w-full space-y-1.5">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest text-center mb-1">
                  Try asking
                </p>
                {SUGGESTED_QUESTIONS.map((q, i) => (
                  <button key={i} onClick={() => send(q)}
                    className="w-full text-left text-xs text-slate-400 px-3 py-2.5 rounded-xl
                      bg-surface-700/60 border border-surface-500/40
                      hover:bg-surface-600 hover:text-slate-200 hover:border-brand-700/40
                      transition-all duration-150 animate-fade-up"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            {!videoUrl && <p className="text-xs text-slate-600 italic">Open a YouTube video to start</p>}
          </div>
        )}

        {/* Thread */}
        {messages.map((msg, i) =>
          msg.type === 'user'
            ? <UserMessage key={i} text={msg.text} />
            : <AiMessage key={i} data={msg.data} />
        )}

        {loading && <TypingIndicator />}

        {error && (
          <div className="glass-card border-red-900/40 px-4 py-3 text-xs text-red-400 animate-fade-up">
            ⚠ {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-surface-600/50 px-3 py-3 flex-shrink-0">
        <div className="flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={videoUrl ? 'Ask about this lecture…' : 'Open a YouTube video first'}
            disabled={!videoUrl || loading}
            rows={1}
            className="ai-input flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || !videoUrl || loading}
            className="w-10 h-10 rounded-xl bg-brand-600 hover:bg-brand-500
              disabled:opacity-30 disabled:cursor-not-allowed flex-shrink-0
              flex items-center justify-center transition-all duration-200 active:scale-90"
            style={{ boxShadow: '0 4px 12px rgba(124,58,237,0.35)' }}
          >
            {loading
              ? <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              : <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                </svg>
            }
          </button>
        </div>
        <p className="text-[10px] text-slate-600 mt-1.5 text-center">
          Shift+Enter for new line · Enter to send
        </p>
      </div>
    </div>
  )
}
