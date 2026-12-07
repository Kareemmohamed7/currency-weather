import { useState } from "react"
import { CloudSun, Coins, Menu, Monitor, Moon, Star, Sun, WifiOff } from "lucide-react"
import { motion } from "motion/react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { ThemeToggle } from "@/components/theme-toggle"
import { useTheme } from "@/hooks/use-theme"
import { useApp, type Page } from "@/lib/app-context"
import { cn } from "@/lib/utils"

const THEMES = [
  { id: "light" as const, label: "فاتح", icon: Sun },
  { id: "dark" as const, label: "داكن", icon: Moon },
  { id: "system" as const, label: "تلقائي", icon: Monitor },
]

const NAV: { id: Page; label: string; icon: typeof Coins }[] = [
  { id: "currency", label: "العملات", icon: Coins },
  { id: "weather", label: "الطقس", icon: CloudSun },
  { id: "favorites", label: "المفضلة", icon: Star },
]

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl text-start outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35"
    >
      <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-[#0ea5a4] text-primary-foreground shadow-sm">
        <Coins className="size-5" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-extrabold tracking-tight">عملات وطقس</span>
        <span className="text-[11px] font-medium text-muted-foreground">لوحة الأسعار والطقس</span>
      </span>
    </button>
  )
}

export function AppHeader() {
  const { page, setPage, online } = useApp()
  const { theme, setTheme } = useTheme()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const go = (next: Page) => {
    setPage(next)
    setDrawerOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-3">
        <Brand onClick={() => go("currency")} />

        <nav aria-label="التنقل الرئيسي" className="mx-auto hidden items-center gap-1 rounded-xl bg-secondary/70 p-1 min-[787px]:flex">
          {NAV.map((item) => {
            const active = page === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35",
                  active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-lg bg-primary shadow-sm"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <item.icon className="relative size-4" />
                <span className="relative">{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="ms-auto flex items-center gap-1 min-[787px]:ms-0">
          {!online && (
            <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground sm:inline-flex">
              <WifiOff className="size-3.5" />
              بدون اتصال
            </span>
          )}
          <ThemeToggle />

          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="min-[787px]:hidden"
                aria-label="فتح القائمة"
                aria-expanded={drawerOpen}
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86%] max-w-[320px] gap-0 p-0">
              <SheetHeader className="border-b border-border px-5 py-4">
                <Brand onClick={() => go("currency")} />
                <SheetTitle className="sr-only">القائمة الرئيسية</SheetTitle>
                <SheetDescription className="sr-only">قائمة التنقل بين صفحات التطبيق</SheetDescription>
              </SheetHeader>

              <nav aria-label="التنقل" className="flex flex-col gap-1 p-3">
                {NAV.map((item) => {
                  const active = page === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => go(item.id)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors",
                        active
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      <item.icon className="size-5" />
                      {item.label}
                      {active && <span className="ms-auto size-1.5 rounded-full bg-primary" />}
                    </button>
                  )
                })}
              </nav>

              <div className="mt-auto flex flex-col gap-4 border-t border-border px-5 py-4">
                <div>
                  <p className="mb-2 text-xs font-semibold text-muted-foreground">المظهر</p>
                  <div className="grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1">
                    {THEMES.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setTheme(option.id)}
                        aria-pressed={theme === option.id}
                        className={cn(
                          "flex flex-col items-center gap-1 rounded-lg py-2 text-[11px] font-semibold transition-colors",
                          theme === option.id
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <option.icon className="size-4" />
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="text-xs leading-6 text-muted-foreground">
                  <p className="font-semibold text-foreground">مصادر البيانات</p>
                  <p>أسعار الصرف: open.er-api.com</p>
                  <p>الطقس: Open-Meteo</p>
                  <p className="mt-1">كل البيانات محفوظة في المتصفح — بدون سيرفر.</p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
