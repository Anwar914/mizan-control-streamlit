import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { Info, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Block } from '@/lib/course'

// Same allow-list idea as bleach in the Streamlit app: structure only, no classes, styles or scripts.
const schema = {
  ...defaultSchema,
  attributes: { ...defaultSchema.attributes, '*': [] as string[] },
}

/** Source blocks often start flush and continue indented; Markdown would turn the rest into code. */
export function unindent(text: string) {
  const trimmed = text.replace(/^\n+|\n+$/g, '')
  const nl = trimmed.indexOf('\n')
  if (nl === -1) return trimmed.trim()
  const first = trimmed.slice(0, nl).trim()
  const rest = trimmed.slice(nl + 1).split('\n')
  const indent = Math.min(...rest.filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length), Infinity)
  const body = rest.map((l) => l.slice(Number.isFinite(indent) ? indent : 0)).join('\n')
  return `${first}\n${body}`.trim()
}

function Markdown({ text }: { text: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw, [rehypeSanitize, schema]]}>
      {text}
    </ReactMarkdown>
  )
}

export function LessonContent({ blocks }: { blocks: Block[] }) {
  return (
    <div className="lesson-prose">
      {blocks.map((block, i) => {
        const text = unindent(block.text)
        if (text === '---') return <hr key={i} />
        if (block.kind === 'latex')
          return <div key={i} dir="ltr" className="my-5 overflow-x-auto" dangerouslySetInnerHTML={{ __html: katex.renderToString(text, { displayMode: true, throwOnError: false }) }} />
        if (block.kind === 'info' || block.kind === 'success') {
          const Icon = block.kind === 'info' ? Info : CheckCircle2
          return (
            <aside key={i} className="my-5 flex gap-3 rounded-lg border-s-4 border-measure bg-accent px-4 py-3">
              <Icon className="mt-1.5 size-5 shrink-0 text-measure" aria-hidden />
              <div><Markdown text={text} /></div>
            </aside>
          )
        }
        if (text.startsWith('#') && text.includes('الرسم التوضيحي'))
          return (
            <div key={i}><Markdown text={text} />
              <p className="text-sm text-muted-foreground">استكشف النموذج في <Link className="font-semibold text-measure underline underline-offset-4" to="/lab">المختبر الحراري</Link>.</p>
            </div>
          )
        if (text.startsWith('#') && text.includes('أسئلة قصيرة'))
          return (
            <div key={i}><Markdown text={text} />
              <p className="text-sm text-muted-foreground">تدرّب مع تفسير الإجابات في صفحة <Link className="font-semibold text-measure underline underline-offset-4" to="/quiz">اختبر فهمك</Link>.</p>
            </div>
          )
        return <Markdown key={i} text={text} />
      })}
    </div>
  )
}
