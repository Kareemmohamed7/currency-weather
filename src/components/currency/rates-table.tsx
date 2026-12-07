import { useMemo, useState } from "react"
import { ArrowDownRight, ArrowUpRight, Search } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { CurrencyPicker } from "@/components/currency/currency-picker"
import { useApp } from "@/lib/app-context"
import { currencyName, formatPercent, formatRate } from "@/lib/format"
import { readJson, writeJson } from "@/lib/storage"
import { cn } from "@/lib/utils"

type Row = {
  code: string
  name: string
  rate: number
  inverse: number
  change: number | null
}

export function RatesTable() {
  const { rates, ratesStatus, yesterday } = useApp()
  const [base, setBase] = useState<string>(() => readJson<string>("tableBase", "EGP"))
  const [query, setQuery] = useState("")

  const codes = useMemo(() => (rates ? Object.keys(rates.rates).sort() : []), [rates])

  const rows = useMemo<Row[]>(() => {
    if (!rates) return []
    const baseRate = rates.rates[base] ?? 1
    const yesterdayBase = yesterday?.[base.toLowerCase()]
    return codes
      .filter((code) => code !== base)
      .map((code) => {
        const rate = rates.rates[code] / baseRate
        const yesterdayRate = yesterday && yesterdayBase ? yesterday[code.toLowerCase()] / yesterdayBase : null
        const change = yesterdayRate ? (rate / yesterdayRate - 1) * 100 : null
        return { code, name: currencyName(code), rate, inverse: 1 / rate, change }
      })
      .filter((row) => {
        const text = query.trim().toLowerCase()
        if (!text) return true
        return row.code.toLowerCase().includes(text) || row.name.toLowerCase().includes(text)
      })
  }, [rates, codes, base, yesterday, query])

  const updateBase = (code: string) => {
    setBase(code)
    writeJson("tableBase", code)
  }

  return (
    <Card className="min-w-0">
      <CardHeader className="gap-3">
        <div className="min-w-0">
          <CardTitle className="text-lg">أسعار العملات</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            كل الأسعار مقابل <span className="font-semibold text-foreground">{currencyName(base)}</span> — التغير مقارنة بأمس
          </p>
        </div>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-52">
            <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث عن عملة…"
              aria-label="بحث في العملات"
              className="h-10 ps-9"
            />
          </div>
          <div className="w-[9.5rem] shrink-0">
            <CurrencyPicker value={base} onChange={updateBase} codes={codes} label="العملة الأساسية" align="end" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-0">
        {ratesStatus === "loading" && !rates ? (
          <div className="flex flex-col gap-2 px-5">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="max-h-[560px] overflow-y-auto overscroll-contain">
            <table className="w-full border-collapse text-sm">
              <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur">
                <tr className="border-y border-border text-[11px] font-semibold text-muted-foreground">
                  <th scope="col" className="px-5 py-2.5 text-start font-semibold">العملة</th>
                  <th scope="col" className="px-3 py-2.5 text-end font-semibold"><bdi dir="ltr">1 {base} =</bdi></th>
                  <th scope="col" className="hidden px-3 py-2.5 text-end font-semibold min-[600px]:table-cell">
                    بالعكس
                  </th>
                  <th scope="col" className="px-5 py-2.5 text-end font-semibold">24 ساعة</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr
                    key={row.code}
                    className="border-b border-border/60 transition-colors last:border-0 hover:bg-accent/60"
                  >
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-secondary text-[10px] font-bold text-muted-foreground">
                          {row.code.slice(0, 3)}
                        </span>
                        <span className="flex min-w-0 flex-col leading-tight">
                          <span className="text-[13px] font-bold">{row.name}</span>
                          <span className="num text-[11px] text-muted-foreground">{row.code}</span>
                        </span>
                      </div>
                    </td>
                    <td className="num px-3 py-2.5 text-end font-semibold">{formatRate(row.rate)}</td>
                    <td className="num hidden px-3 py-2.5 text-end text-muted-foreground min-[600px]:table-cell">
                      {formatRate(row.inverse)}
                    </td>
                    <td className="px-5 py-2.5 text-end">
                      {row.change === null ? (
                        <span className="text-xs text-muted-foreground">—</span>
                      ) : (
                        <span
                          className={cn(
                            "inline-flex items-center gap-0.5 text-xs font-bold",
                            row.change >= 0 ? "text-positive" : "text-negative"
                          )}
                        >
                          {row.change >= 0 ? (
                            <ArrowUpRight className="size-3.5" />
                          ) : (
                            <ArrowDownRight className="size-3.5" />
                          )}
                          <bdi dir="ltr" className="num">
                            {formatPercent(row.change)}
                          </bdi>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">مفيش عملة مطابقة لبحثك.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
