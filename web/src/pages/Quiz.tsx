import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { Bidi } from '@/components/Bidi'
import { course } from '@/lib/course'
import { useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

export default function Quiz() {
  const { p, update } = useProgress()
  const [retry, setRetry] = useState(false)
  const [picks, setPicks] = useState<Record<number, string>>({})
  const [missing, setMissing] = useState<number | null>(null)
  const shown = course.questions.map((q, i) => ({ q, i })).filter(({ i }) => !retry || p.wrong.includes(i))

  const check = (i: number) => {
    const pick = picks[i]
    if (pick === undefined) return setMissing(i)
    setMissing(null)
    const right = Number(pick) === course.questions[i].correct
    update((s) => ({
      ...s,
      answers: { ...s.answers, [i]: right },
      wrong: right ? s.wrong.filter((x) => x !== i) : [...new Set([...s.wrong, i])],
    }))
  }

  return (
    <>
      <h1 className="mb-4 text-[clamp(30px,4vw,44px)]">اختبر فهمك</h1>
      <div className="mb-6 flex items-center gap-3">
        <Switch id="retry" checked={retry} onCheckedChange={setRetry} />
        <Label htmlFor="retry">أسئلة دفتر الأخطاء فقط ({p.wrong.length})</Label>
      </div>
      {retry && !shown.length && <p className="text-[17px] text-muted-foreground">لا توجد أسئلة تحتاج إعادة. أجب عن الأسئلة أولًا، وستظهر هنا الأسئلة التي أخطأت فيها.</p>}
      <ol className="flex flex-col gap-5">
        {shown.map(({ q, i }) => {
          const result = p.answers[i]
          return (
            <li key={i} className="rounded-lg border bg-card px-5 py-5 sm:px-6">
              <fieldset>
                <legend className="mb-4 text-lg font-semibold leading-relaxed"><Bidi text={q.q} /></legend>
                <RadioGroup value={picks[i] ?? ''} onValueChange={(v) => setPicks((s) => ({ ...s, [i]: v }))} className="gap-3">
                  {q.options.map((o, k) => (
                    <div key={k} className="flex items-center gap-3">
                      <RadioGroupItem id={`q${i}-${k}`} value={String(k)} />
                      <Label htmlFor={`q${i}-${k}`} className="text-[15px] font-normal leading-relaxed"><Bidi text={o} /></Label>
                    </div>
                  ))}
                </RadioGroup>
              </fieldset>
              <Button variant="outline" className="mt-5" onClick={() => check(i)}>تحقّق من الإجابة</Button>
              {missing === i && <p role="alert" className="mt-3 text-sm text-destructive">اختر إجابة أولًا.</p>}
              {result !== undefined && (
                <div role="status" className={cn('mt-4 rounded-md border-s-4 px-4 py-3', result ? 'border-measure bg-accent' : 'border-heat bg-heat/10')}>
                  <p className="flex items-center gap-2 font-semibold">
                    {result ? <CheckCircle2 className="size-5 text-measure" /> : <XCircle className="size-5 text-heat" />}
                    {result ? 'إجابة صحيحة.' : 'إجابة غير صحيحة. راجع الفكرة ثم حاول من جديد.'}
                  </p>
                  <p className="mt-1 leading-relaxed"><Bidi text={q.explanation} /></p>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </>
  )
}
