// Drives the Anatomy thermal-rig SVG (MIT) from simulation state, as in streamlit_app.py `rig_svg`.
import rigSource from '../../../thermal-rig.svg?raw'

function hex(c: number[]) { return '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') }
function parse(h: string) { return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) }

/** Neutral grey -> amber -> red for x in [0, 1]. */
export function heatColor(x: number) {
  const stops: [number, number[]][] = [[0, [138, 138, 143]], [0.5, [245, 165, 36]], [1, [229, 72, 77]]]
  x = Math.min(1, Math.max(0, x))
  for (let i = 1; i < stops.length; i++) {
    const [x0, c0] = stops[i - 1], [x1, c1] = stops[i]
    if (x <= x1) { const f = (x - x0) / (x1 - x0); return hex(c0.map((a, k) => a + (c1[k] - a) * f)) }
  }
  return hex(stops[2][1])
}

const mix = (color: string, base: string, f: number) => { const c = parse(color), b = parse(base); return hex(c.map((v, i) => v + (b[i] - v) * f)) }

/** level (0..1) fills the display bar, power (0..1) lights the eight LEDs and the heater glow. */
export function rigSvg(level: number, power: number, label: string) {
  const heat = heatColor(power)
  const clamp = (v: number) => Math.min(1, Math.max(0, v))
  let svg = rigSource.replace(
    '--anatomy-lit:#2f9e98;--anatomy-lit-top:#bfe9e4;--anatomy-lit-shade:#75b9b3',
    `--anatomy-lit:${heat};--anatomy-lit-top:${mix(heat, '#ffffff', 0.55)};--anatomy-lit-shade:${mix(heat, '#ffffff', 0.2)}`,
  )
  const h = 18 * clamp(level)
  svg = svg.replace(
    'd="M372.64 279.57L379.10 283.15L379.10 283.15L372.64 279.57Z" fill="var(--anatomy-lit)"',
    `d="M372.64 279.57L379.10 283.15L379.10 ${(283.15 - h).toFixed(2)}L372.64 ${(279.57 - h).toFixed(2)}Z" fill="${heatColor(level)}"`,
  )
  const lit = Math.round(8 * clamp(power))
  for (let n = 0; n < lit; n++) svg = svg.replace(new RegExp(`(data-led="${n}"[^>]*?)opacity="\\.16"`), '$1opacity="1"')
  svg = svg.replace('viewBox="0 0 720 440"', 'viewBox="105 25 510 375"')
  return svg.replace('aria-label="', `aria-label="${label.replace(/"/g, '')}، `)
}
