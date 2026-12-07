import type { ReactNode } from "react"
import { ArrowLeftRight, CloudSun, MapPin, Star, Trash2, TrendingDown, TrendingUp } from "lucide-react"
import { motion } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeading } from "@/components/page-heading"
import { useApp } from "@/lib/app-context"
import { formatPercent, formatRate } from "@/lib/format"
import { writeJson } from "@/lib/storage"
import { cn } from "@/lib/utils"

export function FavoritesPage() {
  const { pairs, cities, rates, yesterday, togglePair, toggleCity, setPage, setCity } = useApp()

  const pairRows = pairs.map((pair) => {
    const [base, quote] = pair.split("/")
    const rate = rates && rates.rates[base] && rates.rates[quote] ? rates.rates[quote] / rates.rates[base] : Number.NaN
    const yesterdayBase = yesterday?.[base.toLowerCase()]
    const yesterdayQuote = yesterday?.[quote.toLowerCase()]
    const change =
      yesterdayBase && yesterdayQuote && Number.isFinite(rate)
        ? (rate / (yesterdayQuote / yesterdayBase) - 1) * 100
        : null
    return { pair, base, quote, rate, change }
  })

  const openPair = (base: string, quote: string) => {
    writeJson("from", base)
    writeJson("to", quote)
    setPage("currency")
  }

  const openCity = (city: (typeof cities)[number]) => {
    setCity(city)
    setPage("weather")
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeading
        title="المفضلة"
        description="أزواج العملات والمدن اللي بترجعلها دايمًا، محفوظة على جهازك."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
            <Star className="size-3.5 text-primary" />
            محفوظ: {pairs.length + cities.length}
          </span>
        }
      />

      <Card className="min-w-0">
        <CardHeader>
          <div>
            <CardTitle className="text-lg">أزواج العملات</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">السعر الحالي والتغير مقارنة بأمس</p>
          </div>
        </CardHeader>
        <CardContent>
          {pairRows.length === 0 ? (
            <EmptyState
              icon={<ArrowLeftRight className="size-6" />}
              title="مفيش أزواج محفوظة"
              description="افتح صفحة العملات واضغط «أضف للمفضلة» على أي زوج تحبه."
              action={
                <Button variant="outline" onClick={() => setPage("currency")}>
                  روح للعملات
                </Button>
              }
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {pairRows.map((row) => (
                <motion.div
                  key={row.pair}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group relative flex flex-col gap-3 rounded-xl border border-border bg-secondary/30 p-3.5 transition-colors hover:border-primary/30"
                >
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 min-w-8 place-items-center rounded-lg bg-primary/10 px-1.5 text-[10px] font-extrabold text-primary">
                      {row.base}
                    </span>
                    <ArrowLeftRight className="size-3.5 text-muted-foreground" />
                    <span className="grid h-8 min-w-8 place-items-center rounded-lg bg-primary/10 px-1.5 text-[10px] font-extrabold text-primary">
                      {row.quote}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePair(row.pair)}
                      aria-label={`حذف ${row.pair} من المفضلة`}
                      className="ms-auto grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <p className="num text-xl font-extrabold leading-none tracking-tight">{formatRate(row.rate)}</p>
                      <p className="num mt-1 text-[11px] text-muted-foreground">
                        <bdi dir="ltr">
                          1 {row.base} = {formatRate(row.rate)} {row.quote}
                        </bdi>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {row.change === null ? (
                        <span className="text-[11px] text-muted-foreground">—</span>
                      ) : (
                        <span
                          className={cn(
                            "inline-flex items-center gap-0.5 text-[11px] font-bold",
                            row.change >= 0 ? "text-positive" : "text-negative"
                          )}
                        >
                          {row.change >= 0 ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                          <bdi dir="ltr" className="num">{formatPercent(row.change)}</bdi>
                        </span>
                      )}
                      <Button variant="outline" size="sm" onClick={() => openPair(row.base, row.quote)}>
                        تحويل
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="min-w-0">
        <CardHeader>
          <div>
            <CardTitle className="text-lg">المدن</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">افتح طقس أي مدينة محفوظة بضغطة</p>
          </div>
        </CardHeader>
        <CardContent>
          {cities.length === 0 ? (
            <EmptyState
              icon={<CloudSun className="size-6" />}
              title="مفيش مدن محفوظة"
              description="ابحث عن مدينة في صفحة الطقس واضغط «حفظ المدينة»."
              action={
                <Button variant="outline" onClick={() => setPage("weather")}>
                  روح للطقس
                </Button>
              }
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {cities.map((city) => (
                <div
                  key={city.id}
                  className="group flex items-center gap-3 rounded-xl border border-border bg-secondary/30 p-3.5 transition-colors hover:border-primary/30"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <MapPin className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{city.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {[city.admin1 && city.admin1 !== city.name ? city.admin1 : null, city.country].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCity(city)}
                    aria-label={`حذف ${city.name} من المفضلة`}
                    className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                  <Button variant="ghost" size="sm" onClick={() => openCity(city)}>
                    عرض
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-10 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-secondary text-muted-foreground">{icon}</span>
      <div>
        <p className="font-bold">{title}</p>
        <p className="mx-auto mt-1 max-w-[36ch] text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}
