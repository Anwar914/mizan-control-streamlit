// Thermal plant + P/PI/PID controller, ported 1:1 from streamlit_app.py `simulate`.
export type Mode = 'P' | 'PI' | 'PID'
export interface SimParams {
  mode: Mode; target: number; kp: number; ki: number; kd: number; a: number; b: number; antiwindup: boolean
}
export interface Sample { t: number; T: number; target: number; u: number }

export const DT = 0.05
export const STEPS = 4800 // 240 s
export const EVERY = 4 // keep every 4th step -> 0.2 s resolution
export const U_MAX = 8

export function simulate({ mode, target, kp, ki, kd, a, b, antiwindup }: SimParams): Sample[] {
  let temp = 20, integ = 0, deriv = 0, previous = 20
  const out: Sample[] = []
  const decay = Math.exp(-b * DT)
  const control = (error: number, i: number) =>
    kp * error + (mode !== 'P' ? ki * i : 0) - (mode === 'PID' ? kd * deriv : 0)
  for (let i = 0; i <= STEPS; i++) {
    const error = target - temp
    deriv += (DT / (0.25 + DT)) * ((temp - previous) / DT - deriv)
    const candidate = integ + error * DT
    let raw = control(error, candidate)
    let u = Math.min(U_MAX, Math.max(0, raw))
    if (!antiwindup || raw === u || (raw > U_MAX && error < 0) || (raw < 0 && error > 0)) integ = candidate
    raw = control(error, integ)
    u = Math.min(U_MAX, Math.max(0, raw))
    if (i % EVERY === 0) out.push({ t: i * DT, T: temp, target, u })
    previous = temp
    temp = 20 + (temp - 20) * decay + ((a * u) / b) * (1 - decay)
  }
  return out
}

export interface StepMetrics { overshoot: number; settling: number | null; finalError: number }

export function stepMetrics(data: Sample[], target: number): StepMetrics {
  const step = Math.max(target - 20, 1e-9)
  const outside = data.map((s) => Math.abs(s.T - target) > 0.02 * step)
  let settling: number | null = null
  if (!outside[outside.length - 1]) {
    const last = outside.lastIndexOf(true)
    settling = last === -1 ? 0 : data[last + 1].t
  }
  const peak = Math.max(...data.map((s) => s.T))
  return { overshoot: Math.max(0, ((peak - target) / step) * 100), settling, finalError: target - data[data.length - 1].T }
}
