import { HashRouter, Route, Routes } from 'react-router-dom'
import { DirectionProvider } from '@/components/ui/direction'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AppShell } from '@/components/AppShell'
import { ProgressProvider } from '@/lib/progress'
import Home from '@/pages/Home'
import Pending from '@/pages/Pending'

export default function App() {
  return (
    <DirectionProvider dir="rtl">
      <TooltipProvider>
        <ProgressProvider>
          <HashRouter>
            <AppShell>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/lessons" element={<Pending title="مكتبتك في هندسة التحكم" />} />
                <Route path="/cards" element={<Pending title="مصطلحات بالعربية والألمانية" />} />
                <Route path="/quiz" element={<Pending title="اختبر فهمك" />} />
                <Route path="/notes" element={<Pending title="دفتر ملاحظاتك" />} />
                <Route path="/focus" element={<Pending title="وقت لفكرة واحدة" />} />
                <Route path="/lab" element={<Pending title="المختبر الحراري: P وPI وPID" />} />
                <Route path="*" element={<Pending title="الصفحة غير موجودة" />} />
              </Routes>
            </AppShell>
          </HashRouter>
        </ProgressProvider>
      </TooltipProvider>
    </DirectionProvider>
  )
}
