export type WeatherTone = "clear" | "cloud" | "rain" | "snow" | "storm" | "fog"

export type WeatherCodeInfo = {
  label: string
  tone: WeatherTone
  nightLabel?: string
}

const CODES: Record<number, WeatherCodeInfo> = {
  0: { label: "صافٍ", tone: "clear", nightLabel: "سماء صافية" },
  1: { label: "صافٍ غالبًا", tone: "clear", nightLabel: "صافٍ غالبًا" },
  2: { label: "غائم جزئيًا", tone: "cloud" },
  3: { label: "غائم", tone: "cloud" },
  45: { label: "ضباب", tone: "fog" },
  48: { label: "ضباب متجمد", tone: "fog" },
  51: { label: "رذاذ خفيف", tone: "rain" },
  53: { label: "رذاذ", tone: "rain" },
  55: { label: "رذاذ كثيف", tone: "rain" },
  56: { label: "رذاذ متجمد", tone: "rain" },
  57: { label: "رذاذ متجمد كثيف", tone: "rain" },
  61: { label: "مطر خفيف", tone: "rain" },
  63: { label: "مطر", tone: "rain" },
  65: { label: "مطر غزير", tone: "rain" },
  66: { label: "مطر متجمد", tone: "rain" },
  67: { label: "مطر متجمد غزير", tone: "rain" },
  71: { label: "ثلج خفيف", tone: "snow" },
  73: { label: "ثلج", tone: "snow" },
  75: { label: "ثلج كثيف", tone: "snow" },
  77: { label: "حبيبات ثلج", tone: "snow" },
  80: { label: "زخات مطر خفيفة", tone: "rain" },
  81: { label: "زخات مطر", tone: "rain" },
  82: { label: "زخات مطر قوية", tone: "rain" },
  85: { label: "زخات ثلج", tone: "snow" },
  86: { label: "زخات ثلج كثيفة", tone: "snow" },
  95: { label: "عاصفة رعدية", tone: "storm" },
  96: { label: "عاصفة رعدية وبَرَد", tone: "storm" },
  99: { label: "عاصفة رعدية وبَرَد كثيف", tone: "storm" },
}

export function weatherInfo(code: number, isDay = true): WeatherCodeInfo {
  const info = CODES[code] ?? { label: "غير معروف", tone: "cloud" as WeatherTone }
  if (!isDay && info.nightLabel) return { ...info, label: info.nightLabel }
  return info
}

export function windDirection(degrees: number): string {
  const directions = ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"]
  return directions[Math.round(degrees / 45) % 8]
}
