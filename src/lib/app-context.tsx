import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { loadRates, loadWeather, loadYesterdayRates, type City, type RatesSnapshot, type WeatherData } from "./api"
import { readJson, writeJson } from "./storage"
import { useOnline } from "@/hooks/use-online"

export type Page = "currency" | "weather" | "favorites"

export type LoadStatus = "loading" | "ready" | "error"

export const CAIRO: City = {
  id: 360630,
  name: "القاهرة",
  country: "مصر",
  countryCode: "EG",
  admin1: "القاهرة",
  latitude: 30.0444,
  longitude: 31.2357,
  timezone: "Africa/Cairo",
}

export const QUICK_CITIES: City[] = [
  CAIRO,
  { id: 361058, name: "الإسكندرية", country: "مصر", countryCode: "EG", admin1: "الإسكندرية", latitude: 31.2001, longitude: 29.9187, timezone: "Africa/Cairo" },
  { id: 292223, name: "دبي", country: "الإمارات", countryCode: "AE", admin1: "دبي", latitude: 25.0772, longitude: 55.3093, timezone: "Asia/Dubai" },
  { id: 108410, name: "الرياض", country: "السعودية", countryCode: "SA", admin1: "الرياض", latitude: 24.6877, longitude: 46.7219, timezone: "Asia/Riyadh" },
  { id: 2643743, name: "لندن", country: "المملكة المتحدة", countryCode: "GB", admin1: "إنجلترا", latitude: 51.5085, longitude: -0.1257, timezone: "Europe/London" },
]

type WeatherState = {
  city: City
  data: WeatherData | null
  status: LoadStatus
  stale: boolean
  savedAt: number | null
  error: string | null
}

type AppContextValue = {
  page: Page
  setPage: (page: Page) => void
  online: boolean

  rates: RatesSnapshot | null
  ratesStatus: LoadStatus
  ratesStale: boolean
  ratesSavedAt: number | null
  ratesError: string | null
  refreshRates: () => void
  yesterday: Record<string, number> | null

  weather: WeatherState
  setCity: (city: City) => void
  refreshWeather: () => void

  pairs: string[]
  cities: City[]
  togglePair: (pair: string) => void
  toggleCity: (city: City) => void
  isPairSaved: (pair: string) => boolean
  isCitySaved: (city: City) => boolean
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const online = useOnline()
  const [page, setPageState] = useState<Page>(() => {
    const hash = window.location.hash.replace("#", "")
    return hash === "weather" || hash === "favorites" ? hash : "currency"
  })

  const [rates, setRates] = useState<RatesSnapshot | null>(null)
  const [ratesStatus, setRatesStatus] = useState<LoadStatus>("loading")
  const [ratesStale, setRatesStale] = useState(false)
  const [ratesSavedAt, setRatesSavedAt] = useState<number | null>(null)
  const [ratesError, setRatesError] = useState<string | null>(null)
  const [yesterday, setYesterday] = useState<Record<string, number> | null>(null)

  const [weather, setWeatherState] = useState<WeatherState>(() => ({
    city: readJson<City>("city", CAIRO),
    data: null,
    status: "loading",
    stale: false,
    savedAt: null,
    error: null,
  }))

  const [pairs, setPairs] = useState<string[]>(() => readJson<string[]>("pairs", ["USD/EGP", "EUR/EGP", "SAR/EGP"]))
  const [cities, setCities] = useState<City[]>(() => readJson<City[]>("cities", []))

  const ratesRequest = useRef(0)
  const weatherRequest = useRef(0)

  const refreshRates = useCallback(() => {
    const request = ++ratesRequest.current
    setRatesStatus("loading")
    setRatesError(null)
    loadRates(true)
      .then((result) => {
        if (request !== ratesRequest.current) return
        setRates(result.data)
        setRatesStale(result.stale)
        setRatesSavedAt(result.savedAt)
        setRatesStatus("ready")
      })
      .catch((error: unknown) => {
        if (request !== ratesRequest.current) return
        setRatesError(error instanceof Error ? error.message : "تعذر تحميل الأسعار")
        setRatesStatus("error")
      })
  }, [])

  const refreshWeather = useCallback(() => {
    const request = ++weatherRequest.current
    setWeatherState((state) => ({ ...state, status: state.data ? "ready" : "loading", error: null }))
    loadWeather(weather.city, true)
      .then((result) => {
        if (request !== weatherRequest.current) return
        setWeatherState((current) => ({
          ...current,
          data: result.data,
          status: "ready",
          stale: result.stale,
          savedAt: result.savedAt,
          error: null,
        }))
      })
      .catch((error: unknown) => {
        if (request !== weatherRequest.current) return
        setWeatherState((current) => ({
          ...current,
          status: current.data ? "ready" : "error",
          error: error instanceof Error ? error.message : "تعذر تحميل الطقس",
        }))
      })
  }, [weather.city])

  const setCity = useCallback(
    (city: City) => {
      writeJson("city", city)
      setWeatherState({ city, data: null, status: "loading", stale: false, savedAt: null, error: null })
      const request = ++weatherRequest.current
      loadWeather(city)
        .then((result) => {
          if (request !== weatherRequest.current) return
          setWeatherState({
            city,
            data: result.data,
            status: "ready",
            stale: result.stale,
            savedAt: result.savedAt,
            error: null,
          })
        })
        .catch((error: unknown) => {
          if (request !== weatherRequest.current) return
          setWeatherState({
            city,
            data: null,
            status: "error",
            stale: false,
            savedAt: null,
            error: error instanceof Error ? error.message : "تعذر تحميل الطقس",
          })
        })
    },
    []
  )

  /* first paint: rates + weather in parallel */
  useEffect(() => {
    let active = true
    loadRates()
      .then((result) => {
        if (!active) return
        setRates(result.data)
        setRatesStale(result.stale)
        setRatesSavedAt(result.savedAt)
        setRatesStatus("ready")
      })
      .catch((error: unknown) => {
        if (!active) return
        setRatesError(error instanceof Error ? error.message : "تعذر تحميل الأسعار")
        setRatesStatus("error")
      })
    loadYesterdayRates()
      .then((value) => {
        if (active) setYesterday(value)
      })
      .catch(() => undefined)

    const request = ++weatherRequest.current
    loadWeather(readJson<City>("city", CAIRO))
      .then((result) => {
        if (!active || request !== weatherRequest.current) return
        setWeatherState((current) => ({
          ...current,
          data: result.data,
          status: "ready",
          stale: result.stale,
          savedAt: result.savedAt,
          error: null,
        }))
      })
      .catch((error: unknown) => {
        if (!active || request !== weatherRequest.current) return
        setWeatherState((current) => ({
          ...current,
          status: "error",
          error: error instanceof Error ? error.message : "تعذر تحميل الطقس",
        }))
      })

    return () => {
      active = false
    }
  }, [])

  /* when the connection comes back, refresh whatever failed */
  const wasOnline = useRef(online)
  useEffect(() => {
    if (online && !wasOnline.current) {
      if (ratesStatus === "error") refreshRates()
      if (weather.status === "error") refreshWeather()
    }
    wasOnline.current = online
  }, [online, ratesStatus, weather.status, refreshRates, refreshWeather])

  const setPage = useCallback((next: Page) => {
    setPageState(next)
    if (window.location.hash !== `#${next}`) {
      window.history.replaceState(null, "", `#${next}`)
    }
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace("#", "")
      if (hash === "currency" || hash === "weather" || hash === "favorites") setPageState(hash)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [])

  const togglePair = useCallback((pair: string) => {
    setPairs((current) => {
      const next = current.includes(pair) ? current.filter((item) => item !== pair) : [...current, pair]
      writeJson("pairs", next)
      return next
    })
  }, [])

  const toggleCity = useCallback((city: City) => {
    setCities((current) => {
      const exists = current.some((item) => item.id === city.id)
      const next = exists ? current.filter((item) => item.id !== city.id) : [...current, city]
      writeJson("cities", next)
      return next
    })
  }, [])

  const isPairSaved = useCallback((pair: string) => pairs.includes(pair), [pairs])
  const isCitySaved = useCallback((city: City) => cities.some((item) => item.id === city.id), [cities])

  const value = useMemo<AppContextValue>(
    () => ({
      page,
      setPage,
      online,
      rates,
      ratesStatus,
      ratesStale,
      ratesSavedAt,
      ratesError,
      refreshRates,
      yesterday,
      weather,
      setCity,
      refreshWeather,
      pairs,
      cities,
      togglePair,
      toggleCity,
      isPairSaved,
      isCitySaved,
    }),
    [
      page,
      setPage,
      online,
      rates,
      ratesStatus,
      ratesStale,
      ratesSavedAt,
      ratesError,
      refreshRates,
      yesterday,
      weather,
      setCity,
      refreshWeather,
      pairs,
      cities,
      togglePair,
      toggleCity,
      isPairSaved,
      isCitySaved,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error("useApp must be used inside AppProvider")
  return context
}
