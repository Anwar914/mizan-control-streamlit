import { useMemo, useState } from 'react'
import { ChevronDown, Download } from 'lucide-react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Readouts } from '@/components/Readouts'
import { heatColor, rigSvg } from '@/lib/rig'
import { simulate, stepMetrics, U_MAX, type Mode } from '@/lib/sim'

interface Param { key: 'target' | 'kp' | 'ki' | 'kd' | 'a' | 'b'; label: string; min: number; max: number; step: number; digits: number }
const PARAMS: Param[] = [
  { key: 'target', label: 'الهدف T_set (°C)', min: 30, max: 100, step: 1, digits: 0 },
  { key: 'kp', label: 'Kp', min: 0.1, max: 3, step: 0.1, digits: 1 },
  { key: 'ki', label: 'Ki (s⁻¹)', min: 0, max: 0.2, step: 0.005, digits: 3 },
  { key: 'kd', label: 'Kd (s)', min: 0, max: 2, step: 0.1, digits: 1 },
  { key: 'a', label: 'فعالية التسخين a', min: 0.2, max: 1.6, step: 0.1, digits: 1 },
  { key: 'b', label: 'معامل الفقد b (s⁻¹)', min: 0.01, max: 0.1, step: 0.005, digits: 3 },
]

function ParamSlider({ p, value, onChange, disabled }: { p: Param; value: number; onChange: (v: number) => void; disabled?: boolean }) {
  const id = `param-${p.key}`
  return (
    <div className="grid gap-2.5" aria-disabled={disabled}>
      <div className="flex items-baseline justify-between gap-2">
        <Label id={id} className={disabled ? 'opacity-50' : ''}>{p.label}</Label>
        <output className="ltr-num text-sm font-semibold" dir="ltr">{value.toFixed(p.digits)}</output>
      </div>
      <Slider dir="ltr" aria-labelledby={id} min={p.min} max={p.max} step={p.step} value={[value]} onValueChange={([v]) => onChange(v)} disabled={disabled} />
    </div>
  )
}

const toCsv = (rows: { t: number; T: number; target: number; u: number }[]) =>
  '﻿' + ['t (s),T (°C),الهدف (°C),u', ...rows.map((r) => [r.t.toFixed(2), r.T.toFixed(4), r.target, r.u.toFixed(4)].join(','))].join('\n')

export default function Lab() {
  const [mode, setMode] = useState<Mode>('P')
  const [v, setV] = useState({ target: 60, kp: 1, ki: 0.03, kd: 0.3, a: 0.8, b: 0.04 })
  const [antiwindup, setAntiwindup] = useState(true)
  const [at, setAt] = useState(20)
  const [compare, setCompare] = useState(false)

  const data = useMemo(() => simulate({ mode, antiwindup, ...v }), [mode, antiwindup, v])
  const all = useMemo(
    () => (compare ? (['P', 'PI', 'PID'] as Mode[]).map((m) => simulate({ mode: m, antiwindup, ...v })) : null),
    [compare, antiwindup, v],
  )
  const row = data[Math.min(data.length - 1, Math.round(at / 0.2))]
  const perf = stepMetrics(data, v.target)
  const level = (row.T - 20) / 80
  const svg = useMemo(() => rigSvg(level, row.u / U_MAX, `T = ${row.T.toFixed(1)} °C, u = ${row.u.toFixed(2)}`), [level, row.u, row.T])
  const chart = useMemo(
    () => data.filter((_, i) => i % 2 === 0).map((d, k) => ({ t: d.t, T: d.T, target: d.target, ...(all ? { P: all[0][k * 2].T, PI: all[1][k * 2].T, PID: all[2][k * 2].T } : {}) })),
    [data, all],
  )
  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(data)], { type: 'text/csv' }))
    Object.assign(document.createElement('a'), { href: url, download: 'mizan-thermal.csv' }).click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <h1 className="mb-2 text-[clamp(30px,4vw,44px)]">المختبر الحراري: P وPI وPID</h1>
      <p className="mb-6 text-muted-foreground">غيّر معاملًا واحدًا وراقب أثره على الاستجابة. كل منحنى يحسبه النموذج نفسه.</p>

      <section aria-label="إعدادات التجربة" className="rounded-lg border bg-card px-5 py-5 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="text-sm">نوع المتحكّم</span>
          <ToggleGroup type="single" variant="outline" value={mode} onValueChange={(m) => m && setMode(m as Mode)} dir="ltr" aria-label="نوع المتحكّم">
            {(['P', 'PI', 'PID'] as Mode[]).map((m) => <ToggleGroupItem key={m} value={m} className="px-4">{m}</ToggleGroupItem>)}
          </ToggleGroup>
        </div>
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {PARAMS.map((p) => (
            <ParamSlider key={p.key} p={p} value={v[p.key]} onChange={(x) => setV((s) => ({ ...s, [p.key]: x }))}
              disabled={(p.key === 'ki' && mode === 'P') || (p.key === 'kd' && mode !== 'PID')} />
          ))}
        </div>
        <div className="mt-6 flex items-center gap-3">
          <Switch id="aw" checked={antiwindup} onCheckedChange={setAntiwindup} />
          <Label htmlFor="aw">منع تراكم التكامل عند التشبّع</Label>
        </div>
      </section>

      <div className="mt-6">
        <ParamSlider p={{ key: 'target', label: 'استكشف الزمن t (s)', min: 0, max: 240, step: 0.2, digits: 1 }} value={at} onChange={setAt} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-10">
        <Readouts
          className="grid-cols-3 content-start lg:grid-cols-1"
          items={[
            { label: 'درجة الحرارة T', value: `${row.T.toFixed(1)} °C`, role: 'measure' },
            { label: 'الخطأ e', value: `${(v.target - row.T).toFixed(1)} °C`, role: 'ink' },
            { label: 'خرج المتحكّم u', value: `${row.u.toFixed(2)} / 8`, role: 'heat' },
          ]}
        />
        <figure className="m-0 lg:order-first">
          <div className="relative rounded-lg bg-[#fbfbfa] px-4 pb-6 pt-10 shadow-[0_0_0_1px_var(--grid)]">
            <figcaption className="absolute right-4 top-3 text-sm">الشكل ١: متحكّم {mode}</figcaption>
            <span className="ltr-num absolute left-4 top-3 text-sm text-muted-foreground" dir="ltr">t = {at.toFixed(1)} s</span>
            <div className="[&_svg]:h-auto [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-2"><i className="h-[3px] w-4 rounded" style={{ background: heatColor(row.u / U_MAX) }} />توهج السخان ومؤشرات LED: خرج المتحكّم u</span>
            <span className="inline-flex items-center gap-2"><i className="h-[3px] w-4 rounded" style={{ background: heatColor(level) }} />العمود في الشاشة: درجة الحرارة من 20 إلى 100 °C</span>
          </div>
        </figure>
      </div>

      <Readouts
        className="mt-8 grid-cols-1 sm:grid-cols-3"
        items={[
          { label: 'التجاوز الأقصى', value: `${perf.overshoot.toFixed(1)} %`, note: 'أعلى قيمة فوق الهدف، نسبةً إلى قفزة المرجع', role: 'measure' },
          { label: 'زمن الاستقرار ±2 %', value: perf.settling === null ? 'لم يستقر' : `${perf.settling.toFixed(1)} s`, note: 'منذ متى تبقى T داخل نطاق ±2 % حول الهدف', role: 'measure' },
          { label: 'الخطأ عند t = 240 s', value: `${perf.finalError.toFixed(2)} °C`, note: 'P وحده يترك خطأً دائمًا؛ التكامل في PI وPID يزيله', role: 'ink' },
        ]}
      />

      <div dir="ltr" className="mt-8 h-[320px] w-full" role="img" aria-label="منحنى درجة الحرارة مع الزمن">
        <ResponsiveContainer>
          <LineChart data={chart} margin={{ top: 8, right: 12, bottom: 8, left: 0 }}>
            <CartesianGrid stroke="var(--grid)" vertical={false} />
            <XAxis dataKey="t" type="number" domain={[0, 240]} ticks={[0, 40, 80, 120, 160, 200, 240]} unit=" s" stroke="var(--muted-foreground)" fontSize={12} />
            <YAxis domain={[0, 'auto']} unit="°" stroke="var(--muted-foreground)" fontSize={12} width={44} />
            <Tooltip formatter={(x) => `${Number(x).toFixed(1)} °C`} labelFormatter={(t) => `t = ${Number(t).toFixed(1)} s`} />
            <Legend />
            {all ? (
              <>
                <Line dataKey="P" stroke="#9aa9ae" dot={false} strokeWidth={2} isAnimationActive={false} />
                <Line dataKey="PI" stroke="var(--measure)" dot={false} strokeWidth={2} isAnimationActive={false} />
                <Line dataKey="PID" stroke="var(--foreground)" dot={false} strokeWidth={2} isAnimationActive={false} />
              </>
            ) : (
              <>
                <Line dataKey="T" name="T (°C)" stroke="var(--measure)" dot={false} strokeWidth={2.5} isAnimationActive={false} />
                <Line dataKey="target" name="الهدف" stroke="var(--foreground)" strokeDasharray="6 6" dot={false} strokeWidth={1.5} isAnimationActive={false} />
              </>
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-3">
          <Switch id="cmp" checked={compare} onCheckedChange={setCompare} />
          <Label htmlFor="cmp">قارن P وPI وPID على المنحنى نفسه</Label>
        </div>
        <Button variant="outline" onClick={download}><Download />تنزيل بيانات التجربة CSV</Button>
      </div>

      <Collapsible className="mt-6 rounded-lg border bg-card">
        <CollapsibleTrigger className="group flex w-full items-center justify-between px-5 py-3 text-start font-semibold">
          النموذج والافتراضات
          <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="border-t px-5 py-4">
          <div dir="ltr" className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: katex.renderToString(String.raw`\frac{dT}{dt}=a u-b(T-20),\quad 0\leq u\leq8,\quad T(0)=20`, { displayMode: true }) }} />
          <p className="max-w-[70ch] leading-loose">
            حساب كل 0.05 ثانية بحل أسي للنبات مع دخل ثابت خلال العينة. المشتقة على القياس ومرشحها 0.25 ثانية. لا ضوضاء ولا تأخير ولا تبريد نشط. القيم في نموذج تعليمي وليست إعدادات جهاز حقيقي.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">الحجرة الحرارية مرسومة بأدوات Anatomy (رخصة MIT).</p>
        </CollapsibleContent>
      </Collapsible>
    </>
  )
}
