import { useState } from 'react'
import { clsx } from 'clsx'
import { NotesSkeleton, ErrorCard } from '../components/ui.jsx'
import MarkdownRenderer from '../components/MarkdownRenderer.jsx'
import { generateNotes } from '../services/api.js'

// ── Expandable Section ────────────────────────────────────────
function Section({ title, icon, children, defaultOpen = false, count }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className={clsx('glass-card overflow-hidden transition-all duration-200', open && 'ring-1 ring-brand-700/30')}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-base">{icon}</span>
          <span className="text-sm font-semibold text-slate-200">{title}</span>
          {count !== undefined && (
            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-brand-900/50 text-brand-400 border border-brand-800/40">
              {count}
            </span>
          )}
        </div>
        <svg className={clsx('w-4 h-4 text-slate-600 transition-transform duration-200', open && 'rotate-180')}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="px-4 pb-4 animate-fade-up">
          <div className="h-px bg-surface-600/40 mb-3" />
          {children}
        </div>
      )}
    </div>
  )
}

// ── Overview ──────────────────────────────────────────────────
function OverviewCard({ text }) {
  return (
    <div className="glass-card px-4 py-4 border-l-2 border-brand-500/60">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-base">🎯</span>
        <h3 className="text-sm font-semibold text-slate-100">Overview</h3>
      </div>
      <MarkdownRenderer>{text}</MarkdownRenderer>
    </div>
  )
}

// ── Key Concepts as chips ────────────────────────────────────
function ConceptsSection({ concepts }) {
  return (
    <Section title="Key Concepts" icon="💡" count={concepts.length} defaultOpen>
      <div className="flex flex-wrap gap-2">
        {concepts.map((c, i) => (
          <span
            key={i}
            className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold
              bg-brand-900/40 text-brand-300 border border-brand-700/40
              hover:bg-brand-800/40 hover:border-brand-500/50 transition-colors cursor-default
              animate-fade-up"
            style={{ animationDelay: `${i * 25}ms` }}
          >
            {c}
          </span>
        ))}
      </div>
    </Section>
  )
}

// ── Definitions as cards ──────────────────────────────────────
function DefinitionsSection({ definitions }) {
  return (
    <Section title="Definitions" icon="📖" count={definitions.length}>
      <div className="flex flex-col gap-2.5">
        {definitions.map((d, i) => (
          <div
            key={i}
            className="rounded-xl px-4 py-3 animate-fade-up"
            style={{
              background: 'rgba(124,58,237,0.05)',
              border: '1px solid rgba(139,92,246,0.15)',
              animationDelay: `${i * 40}ms`,
            }}
          >
            <p className="text-xs font-bold text-brand-300 mb-1">{d.term}</p>
            <p className="text-xs text-slate-400 leading-relaxed">{d.definition}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

// ── Detailed Notes with Markdown ──────────────────────────────
function DetailedNotesSection({ text }) {
  return (
    <Section title="Detailed Notes" icon="📝" defaultOpen>
      <MarkdownRenderer>{text}</MarkdownRenderer>
    </Section>
  )
}

// ── Common Mistakes ───────────────────────────────────────────
function MistakesSection({ mistakes }) {
  return (
    <Section title="Common Mistakes" icon="⚠️" count={mistakes.length}>
      <div className="space-y-2">
        {mistakes.map((m, i) => (
          <div
            key={i}
            className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 animate-fade-up"
            style={{
              background: 'rgba(245,158,11,0.05)',
              border: '1px solid rgba(245,158,11,0.15)',
              animationDelay: `${i * 40}ms`,
            }}
          >
            <span className="text-amber-400 text-sm flex-shrink-0 mt-0.5">✗</span>
            <span className="text-xs text-slate-300 leading-relaxed">{m}</span>
          </div>
        ))}
      </div>
    </Section>
  )
}

// ── Revision Sheet as checklist ───────────────────────────────
function RevisionSection({ items }) {
  const [checked, setChecked] = useState({})
  const toggle = (i) => setChecked(prev => ({ ...prev, [i]: !prev[i] }))

  return (
    <Section title="Revision Sheet" icon="✅" count={items.length}>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <button
            key={i}
            onClick={() => toggle(i)}
            className="w-full flex items-start gap-3 rounded-xl px-3 py-2.5 text-left
              hover:bg-surface-600/30 transition-colors animate-fade-up group"
            style={{ animationDelay: `${i * 30}ms` }}
          >
            <div className={clsx(
              'w-4 h-4 rounded flex-shrink-0 mt-0.5 border-2 flex items-center justify-center transition-all',
              checked[i]
                ? 'bg-emerald-500 border-emerald-500'
                : 'border-surface-400 group-hover:border-brand-500'
            )}>
              {checked[i] && (
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className={clsx(
              'text-xs leading-relaxed transition-colors',
              checked[i] ? 'line-through text-slate-600' : 'text-slate-300'
            )}>
              {item}
            </span>
          </button>
        ))}
      </div>
    </Section>
  )
}

// ── Key Takeaways ─────────────────────────────────────────────
function TakeawaysSection({ items }) {
  return (
    <Section title="Key Takeaways" icon="🚀" defaultOpen>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-start gap-3 rounded-xl px-3 py-2.5 animate-fade-up"
            style={{
              background: 'rgba(124,58,237,0.07)',
              border: '1px solid rgba(139,92,246,0.15)',
              animationDelay: `${i * 40}ms`,
            }}
          >
            <span className="text-[11px] font-bold text-brand-400 w-5 flex-shrink-0 mt-0.5 text-right">
              {i + 1}.
            </span>
            <MarkdownRenderer className="flex-1 text-xs">{item}</MarkdownRenderer>
          </div>
        ))}
      </div>
    </Section>
  )
}

// ── Loading States ────────────────────────────────────────────
function GeneratingState({ step, label }) {
  const steps = [
    { label: 'Fetching transcript…', done: step > 0 },
    { label: 'Analyzing lecture…',   done: step > 1 },
    { label: 'Generating notes…',    done: step > 2 },
    { label: 'Building study pack…', done: step > 3 },
  ]
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-12">
      <div className="w-12 h-12 rounded-full border-2 border-brand-800 border-t-brand-400 animate-spin" />
      {label && (
        <div className="px-3 py-1.5 rounded-lg text-xs font-medium text-amber-400 bg-amber-900/20 border border-amber-800/30 animate-fade-up">
          {label}
        </div>
      )}
      <div className="w-full space-y-2.5">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <div className={clsx(
              'w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center border transition-all duration-500',
              s.done
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                : i === step
                ? 'border-brand-500 bg-brand-900/30'
                : 'border-surface-500'
            )}>
              {s.done ? (
                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : i === step ? (
                <div className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
              ) : null}
            </div>
            <span className={clsx(
              'text-xs transition-colors duration-500',
              s.done ? 'text-slate-500 line-through' : i === step ? 'text-slate-200 font-medium' : 'text-slate-600'
            )}>
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}


// ── Helpers ──────────────────────────────────────────────────
/** True only if the response is completely absent (null/undefined or all empty) */
function isTotallyEmpty(result) {
  if (!result) return true
  return (
    !result.overview?.trim() &&
    !result.key_concepts?.length &&
    !result.detailed_notes?.trim() &&
    !result.key_takeaways?.length &&
    !result.definitions?.length &&
    !result.revision_sheet?.length
  )
}

/** True if the response has SOME but not all main sections */
function isPartialResponse(result) {
  if (!result) return false
  const fields = [
    result.overview?.trim(),
    result.detailed_notes?.trim(),
    result.key_takeaways?.length,
    result.key_concepts?.length,
  ]
  const present = fields.filter(Boolean).length
  return present > 0 && present < 3
}

// ── Main Notes Tab ────────────────────────────────────────────
export default function NotesTab({ videoUrl }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadStep, setLoadStep] = useState(0)
  const [loadLabel, setLoadLabel] = useState(null)
  const [error, setError] = useState(null)
  const [generated, setGenerated] = useState(false)

  const handleGenerate = async (attempt = 1) => {
    if (!videoUrl) return
    setLoading(true)
    setError(null)
    setLoadStep(0)
    setLoadLabel(attempt > 1 ? `Retrying… (attempt ${attempt}/2)` : null)

    const timer = setInterval(() => setLoadStep(s => Math.min(s + 1, 3)), 1800)

    try {
      const result = await generateNotes(videoUrl)
      clearInterval(timer)

      // Backend silently catches Gemini errors and returns { error: "...", ...empty fields }
      // Surface that real error instead of retrying endlessly on empty data
      if (result?.error) {
        const msg = result.error
        const friendly = msg.includes('token') || msg.includes('limit')
          ? 'This video is too long for the AI to process in one go. Try a shorter video.'
          : msg.includes('quota') || msg.includes('rate')
          ? 'Gemini API rate limit hit. Please wait a moment and try again.'
          : `AI error: ${msg}`
        setError(friendly)
        setLoading(false)
        return
      }

      // Only retry if the response is 100% empty AND we have attempts left
      if (isTotallyEmpty(result) && attempt < 2) {
        setLoading(false)
        await new Promise(r => setTimeout(r, 800))
        return handleGenerate(attempt + 1)
      }

      // If still totally empty after retry, show error
      if (isTotallyEmpty(result)) {
        setError(
          'No content was generated. This may happen with non-English videos or videos without captions. Try another video or regenerate.'
        )
        setLoading(false)
        return
      }

      // Show whatever we got — even partial results
      setData(result)
      setGenerated(true)
    } catch (err) {
      clearInterval(timer)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <GeneratingState step={loadStep} label={loadLabel} />

  if (error) return <ErrorCard message={error} onRetry={handleGenerate} />

  if (!generated) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-5 px-6 py-12 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.15),rgba(79,70,229,0.15))', border: '1px solid rgba(139,92,246,0.2)' }}
        >
          <span className="text-3xl">📄</span>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-200 mb-1">Generate Study Notes</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            AI will analyze this lecture and create a full study pack with notes, definitions, and takeaways
          </p>
        </div>
        <button onClick={handleGenerate} disabled={!videoUrl}
          className="btn-primary w-full disabled:opacity-40 disabled:cursor-not-allowed">
          Generate Notes
        </button>
      </div>
    )
  }

  const partial = isPartialResponse(data)

  return (
    <div className="flex flex-col gap-3 p-4">
      {/* Partial content warning */}
      {partial && (
        <div className="flex items-start gap-2.5 rounded-xl px-3 py-2.5"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
          <span className="text-amber-400 text-sm flex-shrink-0">⚠</span>
          <p className="text-xs text-amber-300/80 leading-relaxed">
            Partial content generated. This may happen with non-English or short videos. Try regenerating for more complete notes.
          </p>
        </div>
      )}

      {data.overview && <OverviewCard text={data.overview} />}
      {data.key_concepts?.length > 0 && <ConceptsSection concepts={data.key_concepts} />}
      {data.definitions?.length > 0 && <DefinitionsSection definitions={data.definitions} />}
      {data.detailed_notes && <DetailedNotesSection text={data.detailed_notes} />}
      {data.common_mistakes?.length > 0 && <MistakesSection mistakes={data.common_mistakes} />}
      {data.revision_sheet?.length > 0 && <RevisionSection items={data.revision_sheet} />}
      {data.key_takeaways?.length > 0 && <TakeawaysSection items={data.key_takeaways} />}

      <button onClick={handleGenerate}
        className="btn-secondary w-full mt-1 flex items-center justify-center gap-2 text-xs">
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Regenerate
      </button>
    </div>
  )
}

