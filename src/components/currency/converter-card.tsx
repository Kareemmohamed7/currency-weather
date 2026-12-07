import { useEffect, useMemo, useState } from "react"
import { ArrowDownUp, RefreshCw, Star, TriangleAlert } from "lucide-react"
import { motion } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CurrencyPicker } from "@/components/currency/currency-picker"
import { useApp } from "@/lib/app-context"
import { formatDateTime, formatRate } from "@/lib/format"
import { readJson, writeJson } from "@/lib/storage"
import { cn } from "@/lib/utils"

const QUICK_AMOUNTS = [100, 500, 1000, 5000]

type ConverterCardProps = {
  from: string
  to: string
  onFromChange: (code: string) => void
  onToChange: (code: string) => void
}

export function ConverterCard({ from, to, onFromChange, onToChange }: ConverterCardProps) {
  const { rates, ratesStatus, ratesStale, ratesSavedAt, ratesError, refreshRates, isPairSaved, togglePair } = useApp()

  const [amount, setAmount] = useState<string>(() => readJson<string>("amount", "100"))
  const [flipped, setFlipped] = useState(0)

  useEffect(() => writeJson("amount", amount), [amount])

  const codes = useMemo(() => (rates ? Object.keys(rates.rates).sort() : []), [rates])
  const numericAmount = Number.parseFloat(amount.replace(",", ".")) || 0

  const rate = rates && rates.rates[from] && rates.rates[to] ? rates.rates[to] / rates.rates[from] : Number.NaN
  const result = numericAmount * rate
  const pair = `${from}/${to}`
  const saved = isPairSaved(pair)

  const swap = () => {
    onFromChange(to)
    onToChange(from)
    setFlipped((value) => value + 1)
  }

  if (ratesStatus === "loading" && !rates) {
    return (
      <Card className="gap-4">
        <CardHeader>
          <CardTitle>محوّل العملات</CardTitle>
          <Skeleton className="h-6 w-24" />
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Skeleton className="h-[74px] w-full rounded-xl" />
          <Skeleton className="h-11 w-11 self-center rounded-full" />
          <Skeleton className="h-[74px] w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </CardContent>
      </Card>
    )
  }

  if (ratesStatus === "error" && !rates) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive">
            <TriangleAlert className="size-6" />
          </span>
          <div>
            <p className="font-bold">تعذر تحميل أسعار الصرف</p>
            <p className="mt-1 text-sm text-muted-foreground">{ratesError ?? "اتأكد من الاتصال بالإنترنت وجرب تاني."}</p>
          </div>
          <Button onClick={refreshRates} variant="outline" className="mt-1">
            <RefreshCw className="size-4" />
            إعادة المحاولة
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-16 size-56 rounded-full bg-primary/10 blur-3xl"
      />
      <CardHeader className="relative">
        <div>
          <CardTitle className="text-lg">محوّل العملات</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {ratesStale ? "بيانات محفوظة — آخر تحديث " : "آخر تحديث "}
            {ratesSavedAt ? formatDateTime(ratesSavedAt) : "—"}
          </p>
        </div>
        <Button
          variant={saved ? "default" : "outline"}
          size="sm"
          onClick={() => togglePair(pair)}
          aria-pressed={saved}
          className="shrink-0"
        >
          <Star className={cn("size-4", saved && "fill-current")} />
          {saved ? "محفوظ" : "أضف للمفضلة"}
        </Button>
      </CardHeader>

      <CardContent className="relative flex flex-col gap-3">
        <div className="rounded-xl border border-border bg-secondary/40 p-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="amount" className="text-xs font-semibold text-muted-foreground">
              المبلغ
            </label>
            <span className="num text-[11px] text-muted-foreground">
              <bdi dir="ltr">
                1 {from} = {formatRate(rate)} {to}
              </bdi>
            </span>
          </div>
          <input
            id="amount"
            value={amount}
            onChange={(event) => {
              const next = event.target.value
              if (/^\d*[.,]?\d{0,4}$/.test(next)) setAmount(next)
            }}
            inputMode="decimal"
            autoComplete="off"
            className="num mt-1 w-full bg-transparent text-3xl font-extrabold tracking-tight outline-none placeholder:text-muted-foreground/50 sm:text-4xl"
            placeholder="0"
          />
          <div className="mt-2.5">
            <CurrencyPicker value={from} onChange={onFromChange} codes={codes} label="من عملة" align="start" />
          </div>
        </div>

        <div className="relative flex justify-center">
          <motion.button
            type="button"
            onClick={swap}
            aria-label="عكس العملتين"
            animate={{ rotate: flipped * 180 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="grid size-11 place-items-center rounded-full border border-border bg-card shadow-sm transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/35 outline-none"
          >
            <ArrowDownUp className="size-4 text-primary" />
          </motion.button>
        </div>

        <div className="rounded-xl border border-primary/25 bg-primary/8 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-primary">النتيجة</span>
            <span className="num text-[11px] text-muted-foreground">
              <bdi dir="ltr">
                1 {to} = {formatRate(1 / rate)} {from}
              </bdi>
            </span>
          </div>
          <output
            aria-live="polite"
            className="num mt-1 block w-full truncate text-3xl font-extrabold tracking-tight text-primary sm:text-4xl"
          >
            {formatRate(result)}
          </output>
          <div className="mt-2.5">
            <CurrencyPicker value={to} onChange={onToChange} codes={codes} label="إلى عملة" align="start" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_AMOUNTS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setAmount(String(value))}
              className={cn(
                "num rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                numericAmount === value
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {value.toLocaleString("en-US")}
            </button>
          ))}
          <Button variant="ghost" size="sm" onClick={refreshRates} className="ms-auto">
            <RefreshCw className={cn("size-3.5", ratesStatus === "loading" && "animate-spin")} />
            تحديث
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
