import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { terms } from '@/lib/course'
import { useProgress } from '@/lib/progress'

export default function Cards() {
  const { p, update } = useProgress()
  const [card, setCard] = useState(0)
  const [flip, setFlip] = useState(false)
  const i = card % terms.length
  const [ar, de, meaning] = terms[i]
  const advance = (known: boolean) => {
    if (known) update((s) => ({ ...s, known: [...new Set([...s.known, i])].sort((a, b) => a - b) }))
    setCard((c) => c + 1)
    setFlip(false)
  }
  return (
    <>
      <h1 className="mb-6 text-[clamp(30px,4vw,44px)]">مصطلحات بالعربية والألمانية</h1>
      <section aria-live="polite" className="max-w-[640px] rounded-lg border bg-card px-6 py-6 sm:px-7">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>البطاقة {i + 1} من {terms.length}</span>
          <span>تذكّرت {p.known.length}</span>
        </div>
        <div className="mb-7 mt-2 h-[3px] bg-grid" aria-hidden><div className="h-full bg-measure" style={{ width: `${(p.known.length / terms.length) * 100}%` }} /></div>
        <p className="font-heading text-[clamp(38px,6vw,56px)] leading-snug">{ar}</p>
        {flip && (
          <>
            <p dir="ltr" lang="de" className="text-right text-[26px] font-semibold text-measure">{de}</p>
            <p className="mb-2 mt-1 max-w-[52ch] text-[17px] leading-loose">{meaning}</p>
          </>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          {!flip ? (
            <>
              <Button size="lg" onClick={() => setFlip(true)}>اكشف الترجمة والمعنى</Button>
              <Button size="lg" variant="ghost" onClick={() => advance(false)}>تخطَّ هذه البطاقة</Button>
            </>
          ) : (
            <>
              <Button size="lg" onClick={() => advance(true)}><Check />تذكّرتها</Button>
              <Button size="lg" variant="outline" onClick={() => advance(false)}>راجعها لاحقًا</Button>
            </>
          )}
        </div>
      </section>
    </>
  )
}
