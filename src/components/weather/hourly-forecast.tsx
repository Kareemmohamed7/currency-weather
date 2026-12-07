import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { WeatherIcon } from "@/components/weather/weather-icon"
import { cityNow, formatHourLabel } from "@/lib/format"
import { useApp } from "@/lib/app-context"

export function HourlyForecast() {
  const { weather } = useApp()
  const { data, status } = weather

  const hours = (() => {
    if (!data) return []
    const now = cityNow(data.timezone)
    const startIndex = Math.max(
      data.hourly.time.findIndex((time) => time.slice(0, 16) >= now),
      0
    )
    return data.hourly.time.slice(startIndex, startIndex + 24).map((time, offset) => {
      const index = startIndex + offset
      return {
        time,
        index: offset,
        temperature: data.hourly.temperature[index],
        code: data.hourly.weatherCode[index],
        precipitation: data.hourly.precipitationProbability[index],
      }
    })
  })()

  return (
    <Card className="min-w-0">
      <CardHeader>
        <div>
          <CardTitle className="text-lg">الساعات القادمة</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">24 ساعة قادمة بحسب توقيت المدينة</p>
        </div>
      </CardHeader>
      <CardContent>
        {status === "loading" && !data ? (
          <div className="flex gap-2">
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-28 w-16 shrink-0 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="scroll-x -mx-1 flex gap-1.5 pb-2">
            {hours.map((hour) => (
              <div
                key={hour.time}
                className="flex w-[4.4rem] shrink-0 flex-col items-center gap-1.5 rounded-xl border border-transparent px-1 py-2 transition-colors hover:border-border hover:bg-accent/50"
              >
                <span className="num text-[11px] font-medium text-muted-foreground">
                  <bdi>{formatHourLabel(hour.time, hour.index, data?.timezone)}</bdi>
                </span>
                <WeatherIcon code={hour.code} isDay className="size-6" />
                <span className="num text-sm font-bold">{Math.round(hour.temperature)}°</span>
                <span className="num text-[10px] text-sky-500">{Math.round(hour.precipitation)}%</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
