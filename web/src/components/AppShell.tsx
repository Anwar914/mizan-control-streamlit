import { useState, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { BookOpen, FlaskConical, House, Layers, ListChecks, Menu, NotebookPen, Timer } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const groups = [
  {
    label: 'مساحة التعلّم',
    items: [
      { to: '/', label: 'لوحة التعلّم', icon: House },
      { to: '/lessons', label: 'مكتبتي ودروسي', icon: BookOpen },
      { to: '/cards', label: 'بطاقات المراجعة', icon: Layers },
      { to: '/quiz', label: 'اختبر فهمك', icon: ListChecks },
      { to: '/notes', label: 'ملاحظاتي', icon: NotebookPen },
      { to: '/focus', label: 'جلسة تركيز', icon: Timer },
    ],
  },
  { label: 'من النظرية إلى الواقع', items: [{ to: '/lab', label: 'مختبر P وPI وPID', icon: FlaskConical }] },
]

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-11 place-items-center rounded-lg bg-background pb-1 text-3xl font-semibold text-foreground">م</span>
      <div>
        <b className="block font-heading text-3xl font-semibold leading-tight text-white">ميزان</b>
        <small className="text-xs text-sidebar-foreground/70">هندسة التحكم بالعربية</small>
      </div>
    </div>
  )
}

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="التنقل الرئيسي" className="flex flex-col gap-6">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="mb-2 px-3 text-sm text-sidebar-foreground/70">{g.label}</p>
          <ul className="flex flex-col gap-1">
            {g.items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === '/'}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-md border-s-[3px] border-transparent px-3 py-2 text-[15px] text-sidebar-foreground transition-colors hover:bg-sidebar-accent',
                      isActive && 'border-sidebar-primary bg-sidebar-accent font-semibold text-white',
                    )
                  }
                >
                  <Icon className="size-[18px] opacity-80" aria-hidden />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="hidden w-72 shrink-0 flex-col gap-10 bg-sidebar px-5 py-8 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <Brand />
        <Nav />
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-3 lg:hidden">
        <Brand />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-white" aria-label="افتح القائمة">
              <Menu className="size-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 border-sidebar-border bg-sidebar px-5 py-8 text-sidebar-foreground">
            <SheetTitle className="sr-only">القائمة</SheetTitle>
            <Nav onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </header>
      <main key={pathname} className="mx-auto w-full max-w-[1180px] px-4 pb-16 pt-8 sm:px-8 lg:pt-12">
        {children}
        <footer className="mt-16 border-t pt-6 text-sm text-muted-foreground">
          ميزان. المحتوى من control_arabic.zip المرفق، والتطوير مستقل. Studyflix مرجع لتنظيم الموضوعات فقط؛ لم تُنسخ الفيديوهات أو الصور.
        </footer>
      </main>
    </div>
  )
}
