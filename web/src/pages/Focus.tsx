import { useEffect, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function Focus() {
  const [mins, setMins] = useState(25)
  const [end, setEnd] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!end) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [end])
  const left = end ? Math.max(0, Math.ceil((end - now) / 1000)) : mins * 60
  const running = end !== null && left > 0
  const finished = end !== null && left === 0
  const mmss = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`
  return (
    <>
      <h1 className="mb-6 text-[clamp(30px,4vw,44px)]">وقت لفكرة واحدة</h1>
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid w-full gap-2 sm:w-auto">
          <Label htmlFor="mins">مدة التركيز بالدقائق</Label>
          <Select value={String(mins)} onValueChange={(v) => { setMins(Number(v)); setEnd(null) }}>
            <SelectTrigger id="mins" className="w-full bg-card sm:w-40"><SelectValue /></SelectTrigger>
            <SelectContent>{[5, 15, 25].map((m) => <SelectItem key={m} value={String(m)}>{m} دقيقة</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Button onClick={() => { setNow(Date.now()); setEnd(Date.now() + mins * 60_000) }}><Play />{running ? 'ابدأ من جديد' : 'ابدأ الجلسة'}</Button>
        <Button variant="outline" onClick={() => setEnd(null)}><RotateCcw />إعادة الضبط</Button>
      </div>
      <div className="mt-8 max-w-[640px] border-t-2 border-measure pt-3">
        <span className="text-[15px] text-muted-foreground">{running ? 'الوقت المتبقي' : finished ? 'انتهت الجلسة' : 'جاهز للبدء'}</span>
        <p role="timer" aria-live="off" dir="ltr" className="ltr-num text-right text-[clamp(72px,14vw,140px)] font-semibold leading-tight">{mmss}</p>
        <div className="h-[3px] bg-grid" aria-hidden><div className="h-full bg-measure transition-[width]" style={{ width: `${(1 - left / (mins * 60)) * 100}%` }} /></div>
        {finished && <p role="status" className="mt-4 text-lg">انتهت الجلسة. خذ استراحة قصيرة.</p>}
      </div>
    </>
  )
}
