import { useEffect, useRef, useState } from "react"
import { Loader2, MapPin, Search, X } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { Input } from "@/components/ui/input"
import { searchCities, type City } from "@/lib/api"
import { QUICK_CITIES, useApp } from "@/lib/app-context"
import { cn } from "@/lib/utils"

export function CitySearch() {
  const { weather, setCity } = useApp()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<City[]>([])
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle")
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const text = query.trim()
    if (text.length < 2) {
      setResults([])
      setStatus("idle")
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(() => {
      setStatus("loading")
      searchCities(text, controller.signal)
        .then((cities) => {
          setResults(cities)
          setStatus("done")
          setOpen(true)
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return
          setStatus("error")
        })
    }, 350)
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [query])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [])

  const choose = (city: City) => {
    setCity(city)
    setQuery("")
    setResults([])
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative flex flex-col gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 start-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="ابحث عن مدينة… القاهرة، دبي، الرياض"
          aria-label="ابحث عن مدينة"
          className="h-12 rounded-xl ps-10 pe-10 text-[15px]"
        />
        {status === "loading" && (
          <Loader2 className="absolute top-1/2 end-3.5 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
        {status !== "loading" && query && (
          <button
            type="button"
            onClick={() => {
              setQuery("")
              setResults([])
              setOpen(false)
            }}
            aria-label="مسح البحث"
            className="absolute top-1/2 end-2.5 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}

        <AnimatePresence>
          {open && (status === "done" || status === "error") && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-xl"
            >
              {status === "error" && <p className="px-3 py-3 text-sm text-muted-foreground">تعذر البحث — جرب تاني.</p>}
              {status === "done" && results.length === 0 && (
                <p className="px-3 py-3 text-sm text-muted-foreground">مفيش مدينة بالاسم ده.</p>
              )}
              {results.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => choose(city)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start transition-colors hover:bg-accent focus-visible:bg-accent outline-none"
                >
                  <MapPin className="size-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{city.name}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {[city.admin1, city.country].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_CITIES.map((city) => {
          const active = weather.city.id === city.id
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => choose(city)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {city.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
