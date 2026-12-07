import { readCache, writeCache } from "./storage"

const RATES_URL = "https://open.er-api.com/v6/latest/USD"
const historyUrl = (date: string) => `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${date}/v1/currencies`
const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search"
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast"

const RATES_TTL = 30 * 60 * 1000
const HISTORY_TTL = 6 * 60 * 60 * 1000
const WEATHER_TTL = 15 * 60 * 1000

export class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ApiError"
  }
}

async function fetchJson<T>(url: string, timeoutMs = 15000): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } })
    if (!response.ok) throw new ApiError(`HTTP ${response.status}`)
    return (await response.json()) as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof DOMException && error.name === "AbortError") throw new ApiError("انتهت مهلة الاتصال")
    throw new ApiError("تعذر الاتصال بالخدمة")
  } finally {
    window.clearTimeout(timer)
  }
}

export type RatesSnapshot = {
  base: string
  rates: Record<string, number>
  updatedAt: number
  nextUpdateAt: number
}

type RatesResponse = {
  result: string
  time_last_update_unix: number
  time_next_update_unix: number
  base_code: string
  rates: Record<string, number>
}

export type Loaded<T> = {
  data: T
  stale: boolean
  savedAt: number
}

/** Latest daily rates from open.er-api.com, cached for 30 minutes. */
export async function loadRates(force = false): Promise<Loaded<RatesSnapshot>> {
  const cacheKey = "rates:latest"
  const cached = readCache<RatesSnapshot>(cacheKey, RATES_TTL)
  if (cached && !cached.stale && !force) {
    return { data: cached.value, stale: false, savedAt: cached.savedAt }
  }
  try {
    const json = await fetchJson<RatesResponse>(RATES_URL)
    if (json.result !== "success" || !json.rates) throw new ApiError("استجابة غير صالحة")
    const snapshot: RatesSnapshot = {
      base: json.base_code || "USD",
      rates: json.rates,
      updatedAt: json.time_last_update_unix * 1000,
      nextUpdateAt: json.time_next_update_unix * 1000,
    }
    const savedAt = writeCache(cacheKey, snapshot)
    return { data: snapshot, stale: false, savedAt }
  } catch (error) {
    if (cached) return { data: cached.value, stale: true, savedAt: cached.savedAt }
    throw error
  }
}

type HistoryResponse = Record<string, Record<string, number>> & { date?: string }

function shiftDate(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

type TagResponse = { tags?: Record<string, string> }

let datesPromise: Promise<string[]> | null = null

/** The dataset skips a few days; asking jsDelivr which dates exist avoids failed requests. */
async function availableDates(): Promise<string[]> {
  const cached = readCache<string[]>("history:dates", 12 * 60 * 60 * 1000)
  if (cached && !cached.stale) return cached.value
  if (!datesPromise) {
    datesPromise = fetchJson<TagResponse>("https://data.jsdelivr.com/v1/packages/npm/@fawazahmed0/currency-api", 12000)
      .then((json) => {
        const dates = Object.keys(json.tags ?? {})
          .filter((tag) => /^\d{4}-\d{2}-\d{2}$/.test(tag))
          .sort()
        if (dates.length > 0) writeCache("history:dates", dates)
        return dates
      })
      .catch(() => cached?.value ?? [])
      .finally(() => {
        datesPromise = null
      })
  }
  return datesPromise
}

function nearestDate(dates: string[], target: string): string | null {
  if (dates.length === 0) return null
  let best = dates[0]
  for (const date of dates) {
    if (date <= target) best = date
    else break
  }
  const diffDays = (new Date(`${target}T12:00:00Z`).getTime() - new Date(`${best}T12:00:00Z`).getTime()) / 86400000
  return diffDays <= 7 ? best : null
}

async function fetchHistoryDay(date: string, base: string, quote: string): Promise<number | null> {
  const dates = await availableDates()
  const candidates = dates.length > 0 ? [nearestDate(dates, date)] : [date, shiftDate(date, -1), shiftDate(date, -2)]
  for (const candidate of candidates) {
    if (!candidate) continue
    try {
      const json = await fetchJson<HistoryResponse>(`${historyUrl(candidate)}/${base.toLowerCase()}.json`, 12000)
      const value = json[base.toLowerCase()]?.[quote.toLowerCase()]
      if (typeof value === "number" && Number.isFinite(value)) return value
    } catch {
      continue
    }
  }
  return null
}

function isoDate(daysAgo: number): string {
  const date = new Date()
  date.setUTCHours(12, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() - daysAgo)
  return date.toISOString().slice(0, 10)
}

export type RatePoint = { date: string; value: number }
export type RangeKey = "7d" | "30d" | "1y"

const RANGE_POINTS: Record<RangeKey, number> = { "7d": 8, "30d": 16, "1y": 13 }

export async function loadRateHistory(base: string, quote: string, range: RangeKey): Promise<Loaded<RatePoint[]>> {
  const cacheKey = `history:${base}:${quote}:${range}`
  const cached = readCache<RatePoint[]>(cacheKey, HISTORY_TTL)
  if (cached && !cached.stale) return { data: cached.value, stale: false, savedAt: cached.savedAt }

  const points = RANGE_POINTS[range]
  const step = range === "7d" ? 1 : range === "30d" ? 2 : 30
  const dates = Array.from({ length: points }, (_, index) => isoDate((points - 1 - index) * step))

  try {
    const results = await Promise.all(dates.map((date) => fetchHistoryDay(date, base, quote)))
    const series = results
      .map((value, index) => ({ date: dates[index], value: value ?? Number.NaN }))
      .filter((point) => Number.isFinite(point.value))
    if (series.length < 3) throw new ApiError("لا توجد بيانات تاريخية لهذا الزوج")
    const savedAt = writeCache(cacheKey, series)
    return { data: series, stale: false, savedAt }
  } catch (error) {
    if (cached) return { data: cached.value, stale: true, savedAt: cached.savedAt }
    throw error
  }
}

/** Yesterday's full table, used for the 24h change column. One request for every currency. */
export async function loadYesterdayRates(): Promise<Record<string, number> | null> {
  const date = isoDate(1)
  const cacheKey = `rates:yesterday:${date}`
  const cached = readCache<Record<string, number>>(cacheKey, HISTORY_TTL)
  if (cached && !cached.stale) return cached.value
  const dates = await availableDates()
  const candidates = dates.length > 0 ? [nearestDate(dates, isoDate(1))] : [isoDate(1), isoDate(2), isoDate(3)]
  for (const candidate of candidates) {
    if (!candidate) continue
    try {
      const json = await fetchJson<HistoryResponse>(`${historyUrl(candidate)}/usd.json`, 12000)
      const usd = json["usd"]
      if (usd) {
        writeCache(cacheKey, usd)
        return usd
      }
    } catch {
      continue
    }
  }
  return cached?.value ?? null
}

/* ------------------------------- Weather ------------------------------- */

export type City = {
  id: number
  name: string
  country: string
  countryCode: string
  admin1?: string
  latitude: number
  longitude: number
  timezone?: string
}

export type GeocodeResult = {
  id: number
  name: string
  latitude: number
  longitude: number
  country?: string
  country_code?: string
  admin1?: string
  timezone?: string
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
  const url = `${GEOCODE_URL}?name=${encodeURIComponent(query)}&count=6&language=ar&format=json`
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } })
  if (!response.ok) throw new ApiError(`HTTP ${response.status}`)
  const json = (await response.json()) as { results?: GeocodeResult[] }
  return (json.results ?? []).map((item) => ({
    id: item.id,
    name: item.name,
    country: item.country ?? "",
    countryCode: item.country_code ?? "",
    admin1: item.admin1,
    latitude: item.latitude,
    longitude: item.longitude,
    timezone: item.timezone,
  }))
}

export type WeatherData = {
  latitude: number
  longitude: number
  timezone: string
  utcOffsetSeconds: number
  current: {
    time: string
    temperature: number
    apparent: number
    humidity: number
    precipitation: number
    weatherCode: number
    cloudCover: number
    pressure: number
    windSpeed: number
    windDirection: number
    isDay: boolean
  }
  hourly: {
    time: string[]
    temperature: number[]
    weatherCode: number[]
    precipitationProbability: number[]
  }
  daily: {
    time: string[]
    weatherCode: number[]
    max: number[]
    min: number[]
    sunrise: string[]
    sunset: string[]
    precipitationProbability: number[]
    uvIndex: number[]
  }
}

type ForecastResponse = {
  latitude: number
  longitude: number
  timezone: string
  utc_offset_seconds: number
  current: {
    time: string
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    precipitation: number
    weather_code: number
    cloud_cover: number
    pressure_msl: number
    wind_speed_10m: number
    wind_direction_10m: number
    is_day: number
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    weather_code: number[]
    precipitation_probability: number[]
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    sunrise: string[]
    sunset: string[]
    precipitation_probability_max: number[]
    uv_index_max: number[]
  }
}

export async function loadWeather(city: City, force = false): Promise<Loaded<WeatherData>> {
  const cacheKey = `weather:${city.latitude.toFixed(2)}:${city.longitude.toFixed(2)}`
  const cached = readCache<WeatherData>(cacheKey, WEATHER_TTL)
  if (cached && !cached.stale && !force) return { data: cached.value, stale: false, savedAt: cached.savedAt }

  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m",
    hourly: "temperature_2m,weather_code,precipitation_probability",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max",
    timezone: "auto",
    forecast_days: "7",
    wind_speed_unit: "kmh",
  })

  try {
    const json = await fetchJson<ForecastResponse>(`${FORECAST_URL}?${params.toString()}`)
    const data: WeatherData = {
      latitude: json.latitude,
      longitude: json.longitude,
      timezone: json.timezone,
      utcOffsetSeconds: json.utc_offset_seconds,
      current: {
        time: json.current.time,
        temperature: json.current.temperature_2m,
        apparent: json.current.apparent_temperature,
        humidity: json.current.relative_humidity_2m,
        precipitation: json.current.precipitation,
        weatherCode: json.current.weather_code,
        cloudCover: json.current.cloud_cover,
        pressure: json.current.pressure_msl,
        windSpeed: json.current.wind_speed_10m,
        windDirection: json.current.wind_direction_10m,
        isDay: json.current.is_day === 1,
      },
      hourly: {
        time: json.hourly.time,
        temperature: json.hourly.temperature_2m,
        weatherCode: json.hourly.weather_code,
        precipitationProbability: json.hourly.precipitation_probability,
      },
      daily: {
        time: json.daily.time,
        weatherCode: json.daily.weather_code,
        max: json.daily.temperature_2m_max,
        min: json.daily.temperature_2m_min,
        sunrise: json.daily.sunrise,
        sunset: json.daily.sunset,
        precipitationProbability: json.daily.precipitation_probability_max,
        uvIndex: json.daily.uv_index_max,
      },
    }
    const savedAt = writeCache(cacheKey, data)
    return { data, stale: false, savedAt }
  } catch (error) {
    if (cached) return { data: cached.value, stale: true, savedAt: cached.savedAt }
    throw error
  }
}
