import { HashRouter, Route, Routes } from 'react-router-dom'
import { DirectionProvider } from '@/components/ui/direction'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppShell } from '@/components/AppShell'
import { ProgressProvider } from '@/lib/progress'
import { lazy, Suspense } from 'react'
import Home from '@/pages/Home'
import Pending from '@/pages/Pending'

// Heavier pages (Markdown, KaTeX, Recharts) load on demand.
const Lessons = lazy(() => import('@/pages/Lessons'))
const Cards = lazy(() => import('@/pages/Cards'))
const Quiz = lazy(() => import('@/pages/Quiz'))
const Notes = lazy(() => import('@/pages/Notes'))
const Focus = lazy(() => import('@/pages/Focus'))
const Lab = lazy(() => import('@/pages/Lab'))

export default function App() {
  return (
    <DirectionProvider dir="rtl">
      <TooltipProvider>
        <ProgressProvider>
          <HashRouter>
            <AppShell>
              <Suspense fallback={<p className="text-muted-foreground">جارٍ التحميل…</p>}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/lessons" element={<Lessons />} />
                <Route path="/cards" element={<Cards />} />
                <Route path="/quiz" element={<Quiz />} />
                <Route path="/notes" element={<Notes />} />
                <Route path="/focus" element={<Focus />} />
                <Route path="/lab" element={<Lab />} />
                <Route path="*" element={<Pending title="الصفحة غير موجودة" />} />
              </Routes>
              </Suspense>
            </AppShell>
          </HashRouter>
        </ProgressProvider>
      </TooltipProvider>
    </DirectionProvider>
  )
}
