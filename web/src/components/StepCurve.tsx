/** Hero figure: underdamped step response that draws itself once; the marker shows progress. */
const W = 600, H = 300, X0 = 20, X1 = 580, Y0 = 268, YS = 58

function y(t: number) {
  const z = 0.6, wd = Math.sqrt(1 - z * z)
  const r = 1 - Math.exp(-z * t) * (Math.cos(wd * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * t))
  return Y0 - (Y0 - YS) * r
}

const pts = Array.from({ length: 241 }, (_, k) => [X0 + ((X1 - X0) * k) / 240, y((12 * k) / 240)] as const)
const d = 'M' + pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L')

export function StepCurve({ progress, label }: { progress: number; label: string }) {
  const [mx, my] = pts[Math.round(240 * Math.min(1, Math.max(0, progress)))]
  return (
    <figure className="relative m-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`منحنى استجابة لقفزة يقترب من الهدف؛ ${label}`}>
        <g stroke="var(--grid)" strokeWidth="1">
          {Array.from({ length: 15 }, (_, i) => <path key={`v${i}`} d={`M${20 + i * 40} 20V284`} />)}
          {Array.from({ length: 7 }, (_, i) => <path key={`h${i}`} d={`M20 ${28 + i * 40}H580`} />)}
        </g>
        <path d={`M20 ${YS}H580`} stroke="var(--foreground)" strokeWidth="1.5" strokeDasharray="6 6" />
        <path d="M20 284H580" stroke="var(--foreground)" strokeWidth="1.5" />
        <path className="curve-path" pathLength={1} d={d} fill="none" stroke="var(--measure)" strokeWidth="3" strokeLinecap="round" />
        <g className="curve-marker">
          <path d={`M${mx.toFixed(1)} ${my.toFixed(1)}V284`} stroke="var(--measure)" strokeDasharray="2 4" />
          <circle cx={mx} cy={my} r="8" fill="var(--background)" stroke="var(--measure)" strokeWidth="3" />
        </g>
      </svg>
      <span className="absolute end-0 text-[13px] text-muted-foreground" style={{ top: `calc(${((YS / H) * 100).toFixed(1)}% - 28px)` }}>الهدف</span>
      <figcaption
        className="absolute whitespace-nowrap text-[13px] font-semibold text-measure"
        style={{ top: `calc(${((my / H) * 100).toFixed(1)}% + 14px)`, left: `min(calc(${((mx / W) * 100).toFixed(1)}% + 14px), 70%)` }}
      >
        {label}
      </figcaption>
    </figure>
  )
}
