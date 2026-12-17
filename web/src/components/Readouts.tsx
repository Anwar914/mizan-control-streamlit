import { cn } from '@/lib/utils'

export type Role = 'ink' | 'measure' | 'heat'
const ruleColor: Record<Role, string> = { ink: 'border-foreground', measure: 'border-measure', heat: 'border-heat' }

export interface ReadoutItem { label: string; value: string; note?: string; role: Role }

/** Plain value readouts with a top rule colored by the control-loop role. */
export function Readouts({ items, className }: { items: ReadoutItem[]; className?: string }) {
  return (
    <dl className={cn('grid gap-x-6 gap-y-5', className)}>
      {items.map((it) => (
        <div key={it.label} className={cn('border-t-2 pt-2.5', ruleColor[it.role])}>
          <dt className="text-sm text-muted-foreground">{it.label}</dt>
          <dd className="ltr-num text-right text-[28px] font-semibold leading-normal" dir="ltr">{it.value}</dd>
          {it.note && <dd className="text-[13px] leading-relaxed text-muted-foreground">{it.note}</dd>}
        </div>
      ))}
    </dl>
  )
}
