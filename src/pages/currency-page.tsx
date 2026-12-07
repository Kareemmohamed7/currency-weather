import { useEffect, useState } from "react"
import { ArrowLeftRight, Clock3 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { ConverterCard } from "@/components/currency/converter-card"
import { RateChart } from "@/components/currency/rate-chart"
import { RatesTable } from "@/components/currency/rates-table"
import { PageHeading } from "@/components/page-heading"
import { useApp } from "@/lib/app-context"
import { formatDateTime } from "@/lib/format"
import { readJson, writeJson } from "@/lib/storage"

export function CurrencyPage() {
  const { ratesSavedAt, ratesStale } = useApp()
  const [from, setFrom] = useState<string>(() => readJson<string>("from", "USD"))
  const [to, setTo] = useState<string>(() => readJson<string>("to", "EGP"))

  useEffect(() => writeJson("from", from), [from])
  useEffect(() => writeJson("to", to), [to])

  return (
    <div className="flex flex-col gap-5">
      <PageHeading
        title="تحويل العملات"
        description="أسعار صرف محدثة يوميًا لأكثر من 160 عملة، مع رسم بياني للحركة ومقارنة بالتغير اليومي."
        actions={
          ratesSavedAt ? (
            <Badge variant={ratesStale ? "outline" : "default"} className="h-7 gap-1.5 px-3">
              <Clock3 className="size-3.5" />
              {ratesStale ? "بيانات محفوظة" : "آخر تحديث"} {formatDateTime(ratesSavedAt)}
            </Badge>
          ) : (
            <Badge variant="outline" className="h-7 gap-1.5 px-3">
              <ArrowLeftRight className="size-3.5" />
              جاري التحديث
            </Badge>
          )
        }
      />

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)]">
        <ConverterCard from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
        <RateChart from={from} to={to} />
      </div>

      <RatesTable />
    </div>
  )
}
