import { describe, expect, it } from 'vitest'
import { simulate, stepMetrics, type Mode } from './sim'

// Reference values produced by the Python implementation in streamlit_app.py.
const ref: Record<Mode, { T: number[]; u: number[]; settling: number | null; finalError: number }> = {
  P: { T: [20, 49.00308, 58.095212, 58.095238, 58.095238], u: [8, 8, 1.904788, 1.904762, 1.904762], settling: null, finalError: 1.9047619 },
  PI: { T: [20, 49.00308, 58.858887, 59.94083, 59.998302], u: [8, 8, 1.985207, 1.999231, 1.999978], settling: 32, finalError: 0.0016976 },
  PID: { T: [20, 49.00308, 58.958175, 59.947487, 59.998543], u: [8, 8, 1.987369, 1.999336, 1.999982], settling: 29, finalError: 0.0014575 },
}
const idx = [0, 25, 100, 600, 1200]

describe('simulate matches the Python model', () => {
  for (const mode of ['P', 'PI', 'PID'] as Mode[]) {
    it(mode, () => {
      const d = simulate({ mode, target: 60, kp: 1, ki: 0.03, kd: 0.3, a: 0.8, b: 0.04, antiwindup: true })
      expect(d).toHaveLength(1201)
      idx.forEach((i, k) => {
        expect(d[i].T).toBeCloseTo(ref[mode].T[k], 5)
        expect(d[i].u).toBeCloseTo(ref[mode].u[k], 5)
      })
      const m = stepMetrics(d, 60)
      expect(m.overshoot).toBe(0)
      expect(m.settling === null ? null : Number(m.settling.toFixed(4))).toBe(ref[mode].settling)
      expect(m.finalError).toBeCloseTo(ref[mode].finalError, 6)
    })
  }
})
