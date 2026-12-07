import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { LessonContent } from '@/components/LessonContent'
import { course, lessonTitle } from '@/lib/course'
import { useProgress } from '@/lib/progress'

export default function Lessons() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const { p, update } = useProgress()
  const items = useMemo(() => course.lessons.filter((l) => l.title.includes(query.trim())), [query])
  const requested = Number(params.get('n'))
  const lesson = items.find((l) => l.number === requested) ?? items[0]
  const select = (n: number) => { setParams({ n: String(n) }, { replace: true }); window.scrollTo({ top: 0 }) }
  const idx = lesson ? course.lessons.findIndex((l) => l.number === lesson.number) : -1
  const prev = course.lessons[idx - 1], next = course.lessons[idx + 1]
  const noteKey = lesson ? `lesson-${lesson.number}` : ''
  const isDone = lesson ? p.done.includes(lesson.number) : false

  return (
    <>
      <h1 className="mb-6 text-[clamp(30px,4vw,44px)]">مكتبتك في هندسة التحكم</h1>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="lesson-search">ابحث في عنوان الدرس</Label>
          <Input id="lesson-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="مثلًا: PID" className="bg-card" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="lesson-select">اختر الدرس</Label>
          <Select value={lesson ? String(lesson.number) : undefined} onValueChange={(v) => select(Number(v))} disabled={!items.length}>
            <SelectTrigger id="lesson-select" className="w-full bg-card"><SelectValue placeholder="لا توجد نتائج" /></SelectTrigger>
            <SelectContent>
              {items.map((l) => (
                <SelectItem key={l.number} value={String(l.number)}>
                  {p.done.includes(l.number) ? '✓ ' : ''}{lessonTitle(l.title)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!lesson ? (
        <p className="text-muted-foreground">لا يوجد درس يطابق «{query}». جرّب كلمة أقصر أو امسح البحث.</p>
      ) : (
        <>
          <article className="rounded-lg border bg-card px-5 py-6 sm:px-8">
            <h2 className="mb-2 text-[1.75rem]">{lessonTitle(lesson.title)}</h2>
            <LessonContent blocks={lesson.blocks} />
          </article>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              disabled={isDone}
              onClick={() => update((s) => ({ ...s, done: [...new Set([...s.done, lesson.number])].sort((a, b) => a - b) }))}
            >
              <Check />
              {isDone ? 'أكملت هذا الدرس' : 'أكملت الدرس'}
            </Button>
            <div className="ms-auto flex gap-2">
              {prev && <Button variant="outline" onClick={() => select(prev.number)}><ChevronRight />الدرس {prev.number}</Button>}
              {next && <Button variant="outline" onClick={() => select(next.number)}>الدرس {next.number}<ChevronLeft /></Button>}
            </div>
          </div>

          <div className="mt-8 grid max-w-[70ch] gap-2">
            <Label htmlFor="lesson-note">اكتب ما فهمته من هذا الدرس</Label>
            <Textarea
              id="lesson-note"
              className="min-h-36 bg-card text-base leading-loose"
              value={p.notes[noteKey] ?? ''}
              onChange={(e) => update((s) => ({ ...s, notes: { ...s.notes, [noteKey]: e.target.value } }))}
            />
            <p className="text-sm text-muted-foreground">تُحفظ الملاحظة تلقائيًا في هذا المتصفح.</p>
          </div>
        </>
      )}
    </>
  )
}
