import { useEffect, useMemo, useRef, useState } from "react"
import { RefreshCw, TrendingDown, TrendingUp, TriangleAlert } from "lucide-react"
import { motion } from "motion/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { loadRateHistory, type RangeKey, type RatePoint } from "@/lib/api"
import { formatDateShort, formatPercent, formatRate } from "@/lib/format"
import { cn } from "@/lib/utils"

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "7d", label: "أسبوع" },
  { key: "30d", label: "شهر" },
  { key: "1y", label: "سنة" },
]

const W = 640
const H = 240
const PAD = { top: 18, right: 14, bottom: 22, left: 14 }

type ChartState = {
  status: "loading" | "ready" | "error"
  points: RatePoint[]
  error: string | null
}

function smoothPath(coords: { x: number; y: number }[]): string {
  if (coords.length === 0) return ""
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`
  let path = `M ${coords[0].x} ${coords[0].y}`
  for (let index = 0; index < coords.length - 1; index += 1) {
    const current = coords[index]
    const next = coords[index + 1]
    const midX = (current.x + next.x) / 2
    path += ` C ${midX} ${current.y}, ${midX} ${next.y}, ${next.x} ${next.y}`
  }
  return path
}

export function RateChart({ from, to }: { from: string; to: string }) {
  const [range, setRange] = useState<RangeKey>("30d")
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<ChartState>({ status: "loading", points: [], error: null })
  const [hover, setHover] = useState<number | null>(null)
  const requestId = useRef(0)

  useEffect(() => {
    const id = ++requestId.current
    setState({ status: "loading", points: [], error: null })
    setHover(null)
    loadRateHistory(from, to, range)
      .then((result) => {
        if (id !== requestId.current) return
        setState({ status: "ready", points: result.data, error: null })
      })
      .catch((error: unknown) => {
        if (id !== requestId.current) return
        setState({
          status: "error",
          points: [],
          error: error instanceof Error ? error.message : "تعذر تحميل البيانات التاريخية",
        })
      })
  }, [from, to, range, attempt])

  const geometry = useMemo(() => {
    const values = state.points.map((point) => point.value)
    if (values.length === 0) return null
    const min = Math.min(...values)
    const max = Math.max(...values)
    const span = max - min || Math.abs(max) * 0.01 || 1
    const coords = state.points.map((point, index) => ({
      x: PAD.left + (index / Math.max(state.points.length - 1, 1)) * (W - PAD.left - PAD.right),
      y: PAD.top + (1 - (point.value - min) / span) * (H - PAD.top - PAD.bottom),
    }))
    const change = values.length > 1 ? (values[values.length - 1] / values[0] - 1) * 100 : 0
    return { min, max, coords, change, values }
  }, [state.points])

  const line = geometry ? smoothPath(geometry.coords) : ""
  const area = geometry
    ? `${line} L ${geometry.coords[geometry.coords.length - 1].x} ${H - PAD.bottom} L ${geometry.coords[0].x} ${H - PAD.bottom} Z`
    : ""

  const hoverPoint = geometry && hover !== null ? geometry.coords[hover] : null
  const hoverData = hover !== null ? state.points[hover] : null
  const positive = (geometry?.change ?? 0) >= 0

  return (
    <Card className="min-w-0">
      <CardHeader className="gap-2">
        <div>
          <CardTitle className="text-lg">
            سعر{" "}
            <bdi dir="ltr" className="num">
              {from} / {to}
            </bdi>
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">حركة سعر الصرف من بيانات تاريخية مجانية</p>
        </div>
        <div className="flex rounded-lg border border-border bg-secondary/60 p-0.5">
          {RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setRange(item.key)}
              aria-pressed={range === item.key}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-semibold transition-colors",
                range === item.key
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        {state.status === "loading" && (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-[190px] w-full rounded-xl" />
            <div className="flex gap-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        )}

        {state.status === "error" && (
          <div className="flex h-[190px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border text-center">
            <TriangleAlert className="size-5 text-muted-foreground" />
            <p className="text-sm font-semibold">الرسم البياني مش متاح حاليًا</p>
            <p className="max-w-[26ch] text-xs text-muted-foreground">{state.error}</p>
            <Button variant="outline" size="sm" onClick={() => setAttempt((value) => value + 1)}>
              <RefreshCw className="size-3.5" />
              إعادة المحاولة
            </Button>
          </div>
        )}

        {state.status === "ready" && geometry && (
          <>
            <div
              dir="ltr"
              className="relative w-full select-none"
              onPointerMove={(event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                const ratio = (event.clientX - rect.left) / rect.width
                const index = Math.round(ratio * (state.points.length - 1))
                setHover(Math.min(Math.max(index, 0), state.points.length - 1))
              }}
              onPointerLeave={() => setHover(null)}
            >
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="h-[200px] w-full sm:h-[240px]"
                role="img"
                aria-label={`رسم بياني لسعر ${from} مقابل ${to}`}
              >
                <defs>
                  <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                  const y = PAD.top + step * (H - PAD.top - PAD.bottom)
                  return (
                    <line
                      key={step}
                      x1={PAD.left}
                      x2={W - PAD.right}
                      y1={y}
                      y2={y}
                      stroke="var(--border)"
                      strokeDasharray="3 5"
                      strokeWidth="1"
                    />
                  )
                })}

                <motion.path
                  key={`${from}-${to}-${range}`}
                  d={area}
                  fill="url(#chart-fill)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                />
                <motion.path
                  key={`line-${from}-${to}-${range}`}
                  d={line}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                />

                {hoverPoint && (
                  <>
                    <line
                      x1={hoverPoint.x}
                      x2={hoverPoint.x}
                      y1={PAD.top}
                      y2={H - PAD.bottom}
                      stroke="var(--primary)"
                      strokeOpacity="0.35"
                      strokeDasharray="3 4"
                    />
                    <circle cx={hoverPoint.x} cy={hoverPoint.y} r="5" fill="var(--card)" stroke="var(--primary)" strokeWidth="2.5" />
                  </>
                )}
              </svg>

              {hoverPoint && hoverData && (
                <div
                  className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[130%] rounded-lg border border-border bg-popover px-2.5 py-1.5 text-center shadow-lg"
                  style={{ left: `${(hoverPoint.x / W) * 100}%`, top: `${(hoverPoint.y / H) * 100}%` }}
                >
                  <div className="num text-xs font-bold">{formatRate(hoverData.value)}</div>
                  <div className="num text-[10px] text-muted-foreground">{formatDateShort(hoverData.date)}</div>
                </div>
              )}
            </div>

            <div dir="ltr" className="num flex justify-between text-[10px] text-muted-foreground">
              <span>{formatDateShort(state.points[0].date)}</span>
              <span>{formatDateShort(state.points[Math.floor(state.points.length / 2)].date)}</span>
              <span>{formatDateShort(state.points[state.points.length - 1].date)}</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-xs">
              <span className="text-muted-foreground">
                أعلى <b className="num text-foreground">{formatRate(geometry.max)}</b>
              </span>
              <span className="text-muted-foreground">
                أقل <b className="num text-foreground">{formatRate(geometry.min)}</b>
              </span>
              <span className={cn("ms-auto inline-flex items-center gap-1 font-bold", positive ? "text-positive" : "text-negative")}>
                {positive ? <TrendingUp className="size-3.5" /> : <TrendingDown className="size-3.5" />}
                <span className="num">{formatPercent(geometry.change)}</span>
                <span className="font-normal text-muted-foreground">خلال الفترة</span>
              </span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
