import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { WeatherIcon } from "@/components/weather/weather-icon"
import { formatDayLabel, formatDateShort } from "@/lib/format"
import { useApp } from "@/lib/app-context"
import { weatherInfo } from "@/lib/weather-codes"

export function DailyForecast() {
  const { weather } = useApp()
  const { data, status } = weather

  if (status === "loading" && !data) {
    return (
      <Card className="min-w-0">
        <CardHeader>
          <CardTitle className="text-lg">توقعات 7 أيام</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {Array.from({ length: 7 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full rounded-lg" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (!data) return null

  const weekMin = Math.min(...data.daily.min)
  const weekMax = Math.max(...data.daily.max)
  const span = weekMax - weekMin || 1

  return (
    <Card className="min-w-0">
      <CardHeader>
        <div>
          <CardTitle className="text-lg">توقعات 7 أيام</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">أعلى وأقل درجة خلال الأسبوع</p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col">
        {data.daily.time.map((day, index) => {
          const info = weatherInfo(data.daily.weatherCode[index])
          const min = data.daily.min[index]
          const max = data.daily.max[index]
          const start = ((min - weekMin) / span) * 100
          const width = Math.max(((max - min) / span) * 100, 6)
          return (
            <div
              key={day}
              className="flex items-center gap-3 border-b border-border/60 py-2.5 last:border-0"
            >
              <div className="w-16 shrink-0">
                <p className="text-[13px] font-bold leading-tight">{formatDayLabel(day, index)}</p>
                <p className="num text-[10px] text-muted-foreground">{formatDateShort(day)}</p>
              </div>

              <WeatherIcon code={data.daily.weatherCode[index]} className="size-5 shrink-0" />

              <p className="hidden w-32 truncate text-xs text-muted-foreground sm:block">{info.label}</p>

              <span className="num w-9 shrink-0 text-end text-xs text-muted-foreground">{Math.round(min)}°</span>
              <div className="relative h-1.5 min-w-0 flex-1 rounded-full bg-secondary">
                <div
                  className="absolute inset-y-0 rounded-full bg-gradient-to-l from-primary/40 to-primary"
                  style={{ insetInlineStart: `${start}%`, width: `${width}%` }}
                />
              </div>
              <span className="num w-9 shrink-0 text-xs font-bold">{Math.round(max)}°</span>

              <span className="num hidden w-10 shrink-0 text-end text-[11px] text-sky-500 min-[430px]:block">
                {Math.round(data.daily.precipitationProbability[index] ?? 0)}%
              </span>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
