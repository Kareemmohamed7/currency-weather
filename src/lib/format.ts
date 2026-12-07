const arabic = "ar-EG-u-nu-latn"

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  if (!Number.isFinite(value)) return "—"
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits,
  }).format(value)
}

/** Currency rates need more decimals the smaller they get. */
export function rateDecimals(value: number): number {
  const abs = Math.abs(value)
  if (abs === 0) return 2
  if (abs < 0.0001) return 8
  if (abs < 0.01) return 6
  if (abs < 1) return 4
  if (abs < 100) return 3
  return 2
}

export function formatRate(value: number): string {
  if (!Number.isFinite(value)) return "—"
  return formatNumber(value, rateDecimals(value))
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return "—"
  const sign = value > 0 ? "+" : ""
  return `${sign}${formatNumber(value, 2)}%`
}

export function formatSignedRate(value: number): string {
  return `${value > 0 ? "+" : ""}${formatRate(value)}`
}

const currencyNames = new Map<string, string>()

export function currencyName(code: string): string {
  const cached = currencyNames.get(code)
  if (cached) return cached
  let name = code
  try {
    const display = new Intl.DisplayNames(["ar"], { type: "currency" })
    name = display.of(code) ?? code
  } catch {
    name = code
  }
  currencyNames.set(code, name)
  return name
}

const currencySymbols = new Map<string, string>()

export function currencySymbol(code: string): string {
  const cached = currencySymbols.get(code)
  if (cached) return cached
  let symbol = code.slice(0, 3)
  try {
    const parts = new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      currencyDisplay: "narrowSymbol",
    }).formatToParts(1)
    symbol = parts.find((part) => part.type === "currency")?.value ?? code
  } catch {
    symbol = code
  }
  currencySymbols.set(code, symbol)
  return symbol
}

export function formatClock(iso: string, timeZone?: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return new Intl.DateTimeFormat(arabic, {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(date)
}

export function formatHourLabel(iso: string, index: number, timeZone?: string): string {
  if (index === 0) return "الآن"
  return formatClock(iso, timeZone)
}

export function formatDayLabel(iso: string, index: number): string {
  if (index === 0) return "اليوم"
  if (index === 1) return "غدًا"
  const date = new Date(`${iso.slice(0, 10)}T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat("ar-EG", { weekday: "long", timeZone: "UTC" }).format(date)
}

export function formatDateShort(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T12:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat(arabic, { day: "numeric", month: "short", timeZone: "UTC" }).format(date)
}

/** "Now" as the city experiences it, matching the shape Open-Meteo returns ("2026-12-07T11:00"). */
export function cityNow(timeZone: string): string {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date())
  return parts.replace(" ", "T")
}

export function formatDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat(arabic, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(timestamp))
}

export function formatRelative(timestamp: number): string {
  const diffMs = timestamp - Date.now()
  const minutes = Math.round(diffMs / 60000)
  const formatter = new Intl.RelativeTimeFormat("ar", { numeric: "auto" })
  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute")
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour")
  return formatter.format(Math.round(hours / 24), "day")
}

export function temperature(value: number): string {
  return `${Math.round(value)}°`
}
