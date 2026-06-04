import { clsx } from 'clsx'

/**
 * Skeleton loading block
 */
export function Skeleton({ className }) {
  return <div className={clsx('skeleton', className)} />
}

/**
 * Multi-line skeleton group
 */
export function SkeletonBlock({ lines = 3, className }) {
  return (
    <div className={clsx('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={clsx('h-4', i === lines - 1 ? 'w-2/3' : 'w-full')}
        />
      ))}
    </div>
  )
}

/**
 * Card skeleton for content loading
 */
export function CardSkeleton() {
  return (
    <div className="glass-card p-4 space-y-3">
      <Skeleton className="h-5 w-1/3" />
      <SkeletonBlock lines={3} />
    </div>
  )
}

/**
 * Full notes skeleton
 */
export function NotesSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-4">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <div className="glass-card p-4 space-y-2">
        <Skeleton className="h-5 w-1/4" />
        <div className="flex flex-wrap gap-2 mt-2">
          {[80, 110, 90, 130, 70].map((w, i) => (
            <Skeleton key={i} className="h-6 rounded-full" style={{ width: w }} />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Outline skeleton
 */
export function OutlineSkeleton() {
  return (
    <div className="flex flex-col gap-1 p-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <Skeleton className="h-5 w-12 rounded-full flex-shrink-0" />
          <Skeleton className="h-4 flex-1" style={{ width: `${60 + (i % 3) * 15}%` }} />
        </div>
      ))}
    </div>
  )
}

/**
 * Spinner component
 */
export function Spinner({ size = 'md', className }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }
  return (
    <div
      className={clsx(
        'rounded-full border-2 border-surface-500 border-t-brand-400 animate-spin',
        sizes[size],
        className
      )}
    />
  )
}

/**
 * Typing indicator — 3 bouncing dots
 */
export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <div className="flex items-center gap-1 glass-card px-4 py-3 rounded-2xl rounded-tl-sm">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  )
}

/**
 * Error state card
 */
export function ErrorCard({ message, onRetry }) {
  return (
    <div className="glass-card border-red-900/40 p-5 m-4 flex flex-col items-center gap-3 text-center animate-fade-up">
      <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
        <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
      </div>
      <p className="text-sm text-red-400 font-medium">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary text-xs px-4 py-2">
          Try again
        </button>
      )}
    </div>
  )
}

/**
 * Empty state
 */
export function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 px-6 text-center animate-fade-up">
      <div className="text-4xl">{icon}</div>
      <h3 className="text-sm font-semibold text-slate-300">{title}</h3>
      <p className="text-xs text-slate-500 leading-relaxed max-w-[200px]">{description}</p>
    </div>
  )
}

/**
 * Timestamp chip — clickable, jumps to video position
 */
export function TimestampChip({ displayTime, seconds, onClick }) {
  return (
    <button
      onClick={() => onClick?.(seconds)}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-medium
        bg-brand-900/40 text-brand-300 border border-brand-800/50
        hover:bg-brand-800/40 hover:border-brand-600/50 hover:text-brand-200
        transition-all duration-150 cursor-pointer"
    >
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
      </svg>
      {displayTime}
    </button>
  )
}

/**
 * Success toast notification
 */
export function Toast({ message, type = 'success', visible }) {
  if (!visible) return null
  const styles = {
    success: 'bg-emerald-900/80 border-emerald-700/50 text-emerald-300',
    error: 'bg-red-900/80 border-red-700/50 text-red-300',
    info: 'bg-brand-900/80 border-brand-700/50 text-brand-300',
  }
  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl border 
        text-xs font-medium backdrop-blur-md shadow-lg animate-fade-up ${styles[type]}`}
    >
      {message}
    </div>
  )
}

/**
 * Section divider with label
 */
export function SectionDivider({ label }) {
  return (
    <div className="flex items-center gap-3 my-2">
      <div className="flex-1 h-px bg-surface-600" />
      {label && <span className="section-header text-[10px]">{label}</span>}
      <div className="flex-1 h-px bg-surface-600" />
    </div>
  )
}
