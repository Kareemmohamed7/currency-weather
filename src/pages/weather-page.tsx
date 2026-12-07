import { CloudSun } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { PageHeading } from "@/components/page-heading"
import { CitySearch } from "@/components/weather/city-search"
import { CurrentWeather } from "@/components/weather/current-weather"
import { DailyForecast } from "@/components/weather/daily-forecast"
import { HourlyForecast } from "@/components/weather/hourly-forecast"

export function WeatherPage() {
  return (
    <div className="flex flex-col gap-5">
      <PageHeading
        title="الطقس"
        description="ابحث عن أي مدينة واعرف الطقس الآن، والساعات القادمة، وتوقعات الأسبوع."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
            <CloudSun className="size-3.5 text-primary" />
            بيانات Open-Meteo
          </span>
        }
      />

      <Card className="py-4">
        <CardContent>
          <CitySearch />
        </CardContent>
      </Card>

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]">
        <CurrentWeather />
        <DailyForecast />
      </div>

      <HourlyForecast />
    </div>
  )
}
