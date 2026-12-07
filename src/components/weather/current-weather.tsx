import {
  Cloud,
  CloudRain,
  Droplets,
  Gauge,
  MapPin,
  RefreshCw,
  Star,
  Sun,
  Sunrise,
  Sunset,
  TriangleAlert,
  Wind,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { WeatherIcon, weatherGradient } from "@/components/weather/weather-icon"
import { formatClock, formatDateTime, temperature } from "@/lib/format"
import { useApp } from "@/lib/app-context"
import { weatherInfo, windDirection } from "@/lib/weather-codes"
import { cn } from "@/lib/utils"

export function CurrentWeather() {
  const { weather, refreshWeather, isCitySaved, toggleCity } = useApp()
  const { city, data, status, error, stale, savedAt } = weather

  if (status === "loading" && !data) {
    return (
      <Card className="min-w-0">
        <CardHeader>
          <Skeleton className="h-6 w-40" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-20 w-36" />
            <Skeleton className="size-24 rounded-full" />
          </div>
          <Skeleton className="h-20 w-full rounded-xl" />
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="min-w-0">
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-destructive/10 text-destructive">
            <TriangleAlert className="size-6" />
          </span>
          <div>
            <p className="font-bold">تعذر تحميل الطقس</p>
            <p className="mt-1 text-sm text-muted-foreground">{error ?? "اتأكد من الاتصال بالإنترنت وجرب تاني."}</p>
          </div>
          <Button variant="outline" onClick={refreshWeather}>
            <RefreshCw className="size-4" />
            إعادة المحاولة
          </Button>
        </CardContent>
      </Card>
    )
  }

  const info = weatherInfo(data.current.weatherCode, data.current.isDay)
  const saved = isCitySaved(city)
  const details = [
    { icon: Wind, label: "الرياح", value: `${Math.round(data.current.windSpeed)} كم/س`, hint: windDirection(data.current.windDirection) },
    { icon: Droplets, label: "الرطوبة", value: `${Math.round(data.current.humidity)}%` },
    { icon: Gauge, label: "الضغط", value: `${Math.round(data.current.pressure)} hPa` },
    { icon: Cloud, label: "الغيوم", value: `${Math.round(data.current.cloudCover)}%` },
    { icon: Sun, label: "الأشعة UV", value: `${Math.round(data.daily.uvIndex[0] ?? 0)}` },
    { icon: CloudRain, label: "فرصة المطر", value: `${Math.round(data.daily.precipitationProbability[0] ?? 0)}%` },
    { icon: Sunrise, label: "الشروق", value: formatClock(data.daily.sunrise[0], data.timezone) },
    { icon: Sunset, label: "الغروب", value: formatClock(data.daily.sunset[0], data.timezone) },
  ]

  return (
    <Card className="relative min-w-0 overflow-hidden">
      <div aria-hidden className={cn("pointer-events-none absolute inset-0 bg-gradient-to-bl", weatherGradient(data.current.weatherCode, data.current.isDay))} />

      <CardHeader className="relative">
        <div className="min-w-0">
          <CardTitle className="flex flex-wrap items-center gap-x-2 gap-y-1 text-lg">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">{city.name}</span>
            <span className="truncate text-xs font-medium text-muted-foreground">
              {[city.admin1 && city.admin1 !== city.name ? city.admin1 : null, city.country].filter(Boolean).join(" · ")}
            </span>
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {stale ? "بيانات محفوظة" : "آخر تحديث"} {savedAt ? formatDateTime(savedAt) : "—"}
          </p>
        </div>
        <Button
          variant={saved ? "default" : "outline"}
          size="sm"
          onClick={() => toggleCity(city)}
          aria-pressed={saved}
          className="shrink-0"
        >
          <Star className={cn("size-4", saved && "fill-current")} />
          {saved ? "محفوظة" : "حفظ المدينة"}
        </Button>
      </CardHeader>

      <CardContent className="relative">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-start gap-1">
              <span className="num text-6xl font-extrabold leading-[0.9] tracking-tight sm:text-7xl">
                {Math.round(data.current.temperature)}
              </span>
              <span className="mt-1 text-xl font-bold text-muted-foreground">°C</span>
            </div>
            <p className="mt-2 text-sm font-bold">{info.label}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              الإحساس {temperature(data.current.apparent)} · الرطوبة {Math.round(data.current.humidity)}%
            </p>
          </div>
          <div className="grid size-24 shrink-0 place-items-center rounded-full bg-white/55 ring-1 ring-white/70 backdrop-blur-sm sm:size-28 dark:bg-white/5 dark:ring-white/10">
            <WeatherIcon
              code={data.current.weatherCode}
              isDay={data.current.isDay}
              className="size-14 sm:size-16"
              strokeWidth={1.6}
            />
          </div>
        </div>
      </CardContent>

      <div className="relative mx-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
        {details.map((detail) => (
          <div key={detail.label} className="bg-card/85 px-3 py-2.5 backdrop-blur-sm">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <detail.icon className="size-3.5" />
              <span className="truncate">{detail.label}</span>
            </div>
            <p className="num mt-1 truncate text-sm font-bold">
              {detail.value}
              {detail.hint && <span className="ms-1 text-[11px] font-medium text-muted-foreground">{detail.hint}</span>}
            </p>
          </div>
        ))}
      </div>
      <div className="h-5" />
    </Card>
  )
}
