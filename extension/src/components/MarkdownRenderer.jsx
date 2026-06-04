import { useState, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { clsx } from 'clsx'

// ── Recursively extract plain text from React node tree ───────
// Needed because rehype-highlight wraps code in <span> elements.
function extractText(node) {
  if (node == null) return ''
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (node?.props?.children) return extractText(node.props.children)
  return ''
}

// ── Copy Button ───────────────────────────────────────────────
function CopyButton({ code }) {
  const [copied, setCopied] = useState(false)
  const copy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [code])

  return (
    <button
      onClick={copy}
      className={clsx(
        'px-2 py-1 rounded-md text-[10px] font-medium transition-all duration-150 flex-shrink-0',
        copied
          ? 'bg-emerald-600/30 text-emerald-400 border border-emerald-600/30'
          : 'bg-white/5 text-slate-500 border border-white/10 hover:text-slate-200 hover:bg-white/10'
      )}
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  )
}

// ── Code Block wrapper ────────────────────────────────────────
// Receives the already-highlighted children from rehype-highlight.
// We wrap them in our styled shell and add the copy button.
function CodeBlockShell({ language, plainText, children }) {
  const langLabel = language && language !== 'text' && language !== 'plaintext'
    ? language.toUpperCase()
    : 'Code'

  return (
    <div
      className="my-4 rounded-xl overflow-hidden text-left"
      style={{ background: '#0d1117', border: '1px solid rgba(139,92,246,0.18)' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-2.5"
        style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
          </div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider ml-1">
            {langLabel}
          </span>
        </div>
        <CopyButton code={plainText} />
      </div>
      {/* Code — let hljs spans provide the coloring */}
      <div className="overflow-x-auto">
        <pre
          className="m-0 p-4 text-[0.72rem] leading-relaxed"
          style={{ background: 'transparent', fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
        >
          {children}
        </pre>
      </div>
    </div>
  )
}

// ── Inline code ───────────────────────────────────────────────
function InlineCode({ children }) {
  return (
    <code
      className="px-1.5 py-0.5 rounded-md text-[0.72rem] font-mono text-brand-300 align-middle"
      style={{ background: 'rgba(124,58,237,0.14)', border: '1px solid rgba(139,92,246,0.22)' }}
    >
      {children}
    </code>
  )
}

// ── Callout detection ─────────────────────────────────────────
const CALLOUTS = [
  { re: /^\*?\*?(tip|pro tip|hint)\*?\*?:?\s*/i,        icon: '💡', cls: 'border-amber-600/30 bg-amber-900/10 text-amber-200' },
  { re: /^\*?\*?(warning|caution)\*?\*?:?\s*/i,          icon: '⚠️', cls: 'border-orange-600/30 bg-orange-900/10 text-orange-200' },
  { re: /^\*?\*?(important|key point|note)\*?\*?:?\s*/i, icon: '📌', cls: 'border-blue-600/30 bg-blue-900/10 text-blue-200' },
  { re: /^\*?\*?(example|e\.g\.)\*?\*?:?\s*/i,           icon: '🧠', cls: 'border-emerald-600/30 bg-emerald-900/10 text-emerald-200' },
]

function Blockquote({ children }) {
  const text = extractText(children)
  const callout = CALLOUTS.find(c => c.re.test(text.trim()))
  if (callout) {
    return (
      <div className={clsx('flex gap-2.5 rounded-xl p-3.5 my-3 border', callout.cls)}>
        <span className="text-sm flex-shrink-0">{callout.icon}</span>
        <div className="text-xs leading-relaxed flex-1">{children}</div>
      </div>
    )
  }
  return (
    <blockquote className="border-l-2 border-brand-500/40 pl-3.5 my-3 text-slate-400 italic text-sm leading-relaxed">
      {children}
    </blockquote>
  )
}

// ── Tables ────────────────────────────────────────────────────
const Table = ({ children }) => (
  <div className="overflow-x-auto my-4 rounded-xl" style={{ border: '1px solid rgba(139,92,246,0.15)' }}>
    <table className="w-full text-xs border-collapse">{children}</table>
  </div>
)
const Th = ({ children }) => (
  <th className="px-3 py-2.5 text-left text-slate-200 font-semibold text-[11px]"
    style={{ background: 'rgba(124,58,237,0.12)', borderBottom: '1px solid rgba(139,92,246,0.18)' }}>
    {children}
  </th>
)
const Td = ({ children }) => (
  <td className="px-3 py-2.5 text-slate-400 text-[11px] leading-relaxed"
    style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
    {children}
  </td>
)

// ── Main MarkdownRenderer ─────────────────────────────────────
export default function MarkdownRenderer({ children, className }) {
  if (!children) return null

  return (
    <div className={clsx('md-prose', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // ── Headings ────────────────────────────────────────
          h1: ({ children }) => (
            <h1 className="text-base font-bold text-white mt-5 mb-3 pb-2"
              style={{ borderBottom: '1px solid rgba(139,92,246,0.25)' }}>
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-bold text-slate-100 mt-4 mb-2.5 flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-brand-500 flex-shrink-0" />
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[11px] font-bold text-brand-300 uppercase tracking-wider mt-3.5 mb-1.5">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-xs font-semibold text-slate-300 mt-3 mb-1">{children}</h4>
          ),

          // ── Paragraphs ───────────────────────────────────────
          p: ({ children }) => (
            <p className="text-sm text-slate-300 leading-[1.75] mb-3 last:mb-0">{children}</p>
          ),

          // ── Lists ────────────────────────────────────────────
          ul: ({ children }) => <ul className="space-y-1.5 mb-3 pl-0 list-none">{children}</ul>,
          ol: ({ children, start }) => (
            <ol className="space-y-1.5 mb-3 pl-0 list-none" style={{ counterReset: `list-counter ${(start ?? 1) - 1}` }}>
              {children}
            </ol>
          ),
          li: ({ children, ordered, index }) => (
            <li className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed">
              <span
                className="flex-shrink-0 mt-1 font-mono font-bold text-brand-400"
                style={{ fontSize: '0.65rem' }}
              >
                {ordered ? `${(index || 0) + 1}.` : '▸'}
              </span>
              <span className="flex-1 min-w-0">{children}</span>
            </li>
          ),

          // ── Emphasis ─────────────────────────────────────────
          strong: ({ children }) => (
            <strong className="font-semibold text-slate-100">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="italic text-slate-400">{children}</em>
          ),

          // ── CODE BLOCKS ──────────────────────────────────────
          // rehype-highlight runs first, turning the <code> children into
          // highlighted <span> elements. We intercept `pre` (which only
          // wraps fenced/block code), extract plain text recursively for
          // the copy button, then render our shell around the
          // already-highlighted children.
          pre: ({ children }) => {
            const child = Array.isArray(children) ? children[0] : children
            const className = child?.props?.className ?? ''
            const language = /language-(\w+)/.exec(className)?.[1] ?? ''
            // Extract plain text for copy (traverses the hljs <span> tree)
            const plainText = extractText(child?.props?.children)
            return (
              <CodeBlockShell language={language} plainText={plainText}>
                {children}
              </CodeBlockShell>
            )
          },

          // `code` is now ONLY called for inline code (no language class)
          // Block code goes through `pre` above.
          code: ({ className, children }) => {
            const isBlock = /language-/.test(className ?? '') || /hljs/.test(className ?? '')
            if (isBlock) {
              // Block code rendered inside our pre wrapper — let it pass through
              return <code className={className} style={{ background: 'transparent', fontFamily: 'inherit', fontSize: 'inherit' }}>{children}</code>
            }
            return <InlineCode>{children}</InlineCode>
          },

          // ── Blockquote / Callout ─────────────────────────────
          blockquote: Blockquote,

          // ── Table ────────────────────────────────────────────
          table: Table,
          th: Th,
          td: Td,
          thead: ({ children }) => <thead>{children}</thead>,
          tbody: ({ children }) => <tbody>{children}</tbody>,
          tr: ({ children }) => <tr>{children}</tr>,

          // ── Misc ─────────────────────────────────────────────
          hr: () => <hr className="my-5 border-surface-600/40" />,
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer"
              className="text-brand-400 hover:text-brand-300 underline underline-offset-2 transition-colors">
              {children}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
