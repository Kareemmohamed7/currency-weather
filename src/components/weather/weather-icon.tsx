import {
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react"

import { weatherInfo, type WeatherTone } from "@/lib/weather-codes"
import { cn } from "@/lib/utils"

const TONE_COLOR: Record<WeatherTone, string> = {
  clear: "text-amber-500",
  cloud: "text-slate-400",
  rain: "text-sky-500",
  snow: "text-cyan-400",
  storm: "text-violet-500",
  fog: "text-zinc-400",
}

export function WeatherIcon({
  code,
  isDay = true,
  className,
  strokeWidth = 1.75,
}: {
  code: number
  isDay?: boolean
  className?: string
  strokeWidth?: number
}) {
  const info = weatherInfo(code, isDay)
  const Icon =
    info.tone === "clear"
      ? isDay
        ? Sun
        : Moon
      : info.tone === "rain"
        ? code >= 51 && code <= 57
          ? CloudDrizzle
          : CloudRain
        : info.tone === "snow"
          ? CloudSnow
          : info.tone === "storm"
            ? CloudLightning
            : info.tone === "fog"
              ? CloudFog
              : isDay
                ? CloudSun
                : CloudMoon

  return <Icon aria-hidden className={cn(TONE_COLOR[info.tone], className)} strokeWidth={strokeWidth} />
}

export function weatherGradient(code: number, isDay: boolean): string {
  const tone = weatherInfo(code, isDay).tone
  switch (tone) {
    case "clear":
      return isDay
        ? "from-amber-400/25 via-orange-300/12 to-transparent"
        : "from-indigo-500/25 via-slate-500/12 to-transparent"
    case "rain":
      return "from-sky-500/25 via-blue-400/12 to-transparent"
    case "snow":
      return "from-cyan-400/25 via-sky-300/12 to-transparent"
    case "storm":
      return "from-violet-500/25 via-indigo-400/12 to-transparent"
    case "fog":
      return "from-zinc-400/25 via-slate-300/12 to-transparent"
    default:
      return "from-slate-400/25 via-slate-300/12 to-transparent"
  }
}

export function WeatherGlyph({ code, isDay = true, className }: { code: number; isDay?: boolean; className?: string }) {
  const info = weatherInfo(code, isDay)
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", className)}>
      <WeatherIcon code={code} isDay={isDay} className="size-4" />
      {info.label}
    </span>
  )
}
