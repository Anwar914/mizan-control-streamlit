import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { course, lessonTitle } from '@/lib/course'
import { useProgress } from '@/lib/progress'

export default function Notes() {
  const { p, update } = useProgress()
  const lessonNotes = Object.entries(p.notes).filter(([k, v]) => k !== 'general' && v.trim())
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(p.notes, null, 2)], { type: 'application/json' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'mizan-notes.json' })
    a.click()
    URL.revokeObjectURL(url)
  }
  return (
    <>
      <h1 className="mb-3 text-[clamp(30px,4vw,44px)]">دفتر ملاحظاتك</h1>
      <p className="mb-6 text-muted-foreground">تُحفظ ملاحظاتك تلقائيًا في هذا المتصفح. نزّل نسخة إذا أردت نقلها إلى جهاز آخر.</p>
      <div className="grid max-w-[70ch] gap-2">
        <Label htmlFor="general-note">ملاحظات عامة</Label>
        <Textarea id="general-note" className="min-h-56 bg-card text-base leading-loose" value={p.notes.general ?? ''}
          onChange={(e) => update((s) => ({ ...s, notes: { ...s.notes, general: e.target.value } }))} />
      </div>
      {lessonNotes.length > 0 && (
        <section className="mt-10 max-w-[70ch]">
          <h2 className="mb-4 text-[1.75rem]">ملاحظات الدروس</h2>
          <div className="flex flex-col gap-4">
            {lessonNotes.map(([k, v]) => {
              const n = Number(k.split('-').at(-1))
              const l = course.lessons.find((x) => x.number === n)
              return (
                <article key={k} className="border-t-2 border-measure pt-2">
                  <h3 className="font-semibold">{l ? lessonTitle(l.title) : `الدرس ${n}`}</h3>
                  <p className="whitespace-pre-wrap leading-loose">{v}</p>
                </article>
              )
            })}
          </div>
        </section>
      )}
      <Button variant="outline" className="mt-8" onClick={download}><Download />تنزيل دفتر الملاحظات</Button>
    </>
  )
}
