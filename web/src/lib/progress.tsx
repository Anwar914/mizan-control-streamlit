import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

// Progress lives in the viewer's browser (localStorage), so it survives reloads,
// unlike the Streamlit session state. Nothing is sent to a server.
export interface Progress {
  done: number[]
  answers: Record<number, boolean>
  wrong: number[]
  known: number[]
  notes: Record<string, string>
}

const KEY = 'mizan-progress-v1'
const empty: Progress = { done: [], answers: {}, wrong: [], known: [], notes: {} }

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

interface Ctx { p: Progress; update: (fn: (p: Progress) => Progress) => void; reset: () => void }
const ProgressContext = createContext<Ctx | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Progress>(load)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* private mode: keep in memory */ }
  }, [p])
  const update = useCallback((fn: (p: Progress) => Progress) => setP(fn), [])
  const reset = useCallback(() => setP(empty), [])
  return <ProgressContext.Provider value={{ p, update, reset }}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress outside ProgressProvider')
  return ctx
}

export const points = (p: Progress) =>
  20 * p.done.length + 10 * Object.values(p.answers).filter(Boolean).length + 5 * p.known.length
