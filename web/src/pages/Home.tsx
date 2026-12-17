import { useNavigate } from 'react-router-dom'
import { ArrowUpLeft, BookOpen, FlaskConical, Layers, ListChecks, Timer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Readouts } from '@/components/Readouts'
import { StepCurve } from '@/components/StepCurve'
import { course, STAGES, terms, toArabicDigits } from '@/lib/course'
import { points, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

export default function Home() {
  const { p } = useProgress()
  const go = useNavigate()
  const done = p.done.length
  const correct = Object.values(p.answers).filter(Boolean).length
  const next = course.lessons.find((l) => !p.done.includes(l.number))
  const openLesson = (n: number) => go(`/lessons?n=${n}`)
  const you = done === 0 ? 'نقطة البداية' : done === 9 ? 'وصلت إلى الهدف' : `أنت هنا: ${done} من 9 دروس`

  return (
    <>
      <div className="mb-2 flex items-baseline justify-between gap-4 text-[15px]">
        <p className="text-muted-foreground">مساحتك في هندسة التحكم</p>
        <span>رصيدك <b className="ltr-num">{points(p)}</b> نقطة</span>
      </div>

      <section className="grid items-center gap-6 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-10 md:py-7">
        <div>
          <h1 className="mb-4 text-balance text-[clamp(36px,4.6vw,64px)] leading-snug">كل نظام يبحث عن ميزانه.</h1>
          <p className="max-w-[46ch] text-[17px] leading-loose text-muted-foreground">
            تسعة دروس بالعربية ومختبر حراري تجرّب فيه P وPI وPID بنفسك. المنحنى يتبع تقدّمك: كل درس تنهيه يقرّبه من الهدف.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {next && (
              <Button size="lg" onClick={() => openLesson(next.number)}>
                <BookOpen />
                {done ? 'تابع' : 'ابدأ'} الدرس {next.number}
              </Button>
            )}
            <Button size="lg" variant="outline" onClick={() => go('/lab')}>
              <FlaskConical />
              افتح المختبر الحراري
            </Button>
          </div>
        </div>
        <StepCurve progress={done / 9} label={you} />
      </section>

      <Readouts
        className="my-6 grid-cols-2 md:grid-cols-4"
        items={[
          { label: 'دروس أنهيتها', value: `${done} / 9`, role: 'measure' },
          { label: 'أسئلة أجبت عنها صحيحًا', value: `${correct} / 5`, role: 'measure' },
          { label: 'بطاقات لم تراجعها', value: String(terms.length - p.known.length), role: 'ink' },
          { label: 'نقاطك', value: String(points(p)), note: '20 لكل درس، 10 لكل سؤال، 5 لكل بطاقة', role: 'ink' },
        ]}
      />

      <div className="mt-12 grid gap-12 md:grid-cols-[1.35fr_1fr]">
        <section aria-labelledby="path">
          <h2 id="path" className="mb-6 text-[1.75rem]">مسارك في أربع مراحل</h2>
          <ol className="flex flex-col gap-7">
            {STAGES.map((s, i) => {
              const count = s.lessons.filter((n) => p.done.includes(n)).length
              const complete = count === s.lessons.length
              const first = s.lessons.find((n) => !p.done.includes(n)) ?? s.lessons[0]
              return (
                <li key={s.name} className="grid grid-cols-[40px_1fr] gap-x-3.5">
                  <span
                    className={cn(
                      'grid size-[34px] place-items-center rounded-full border-2 border-foreground font-heading text-[17px]',
                      complete && 'border-measure bg-measure text-white',
                    )}
                    aria-hidden
                  >
                    {toArabicDigits(i + 1)}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{s.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      الدروس {s.lessons[0]}–{s.lessons.at(-1)}، أنهيت {count} من {s.lessons.length}
                    </p>
                    <Button variant="link" className="mt-1 h-auto p-0 font-semibold text-measure" onClick={() => openLesson(first)}>
                      <BookOpen />
                      افتح الدرس {first}
                    </Button>
                  </div>
                </li>
              )
            })}
          </ol>
        </section>

        <section aria-labelledby="practice">
          <h2 id="practice" className="mb-6 text-[1.75rem]">تدرّب اليوم</h2>
          <div className="flex flex-col gap-3">
            {[
              { to: '/quiz', label: 'اختبر فهمك في خمسة أسئلة', icon: ListChecks },
              { to: '/cards', label: 'راجع المصطلحات بالعربية والألمانية', icon: Layers },
              { to: '/focus', label: 'جلسة تركيز لمدة 25 دقيقة', icon: Timer },
            ].map(({ to, label, icon: Icon }) => (
              <Button key={to} variant="outline" className="h-12 justify-start gap-3 bg-card text-[15px] font-normal" onClick={() => go(to)}>
                <Icon className="text-measure" />
                {label}
              </Button>
            ))}
          </div>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            يُحفظ تقدّمك وملاحظاتك في هذا المتصفح فقط، ولا يُرسل إلى أي خادم.
          </p>
          <a
            href="https://mizan-control-ar.nuttycream6.chatgpt.site/book.html"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1 font-semibold text-measure underline decoration-1 underline-offset-4"
          >
            الكتاب المرجعي والمختبرات السابقة
            <ArrowUpLeft className="size-4" aria-hidden />
          </a>
        </section>
      </div>
    </>
  )
}
