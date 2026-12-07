import { useMemo, useState } from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { currencyName, currencySymbol } from "@/lib/format"
import { cn } from "@/lib/utils"

export const POPULAR_CODES = [
  "USD",
  "EUR",
  "GBP",
  "EGP",
  "SAR",
  "AED",
  "KWD",
  "QAR",
  "TRY",
  "JOD",
  "MAD",
  "DZD",
  "TND",
  "IQD",
  "OMR",
  "BHD",
  "INR",
  "CNY",
  "JPY",
  "CHF",
  "CAD",
  "AUD",
  "RUB",
  "BRL",
]

type CurrencyPickerProps = {
  value: string
  onChange: (code: string) => void
  codes: string[]
  label: string
  align?: "start" | "center" | "end"
  className?: string
}

export function CurrencyPicker({ value, onChange, codes, label, align = "start", className }: CurrencyPickerProps) {
  const [open, setOpen] = useState(false)

  const popular = useMemo(() => POPULAR_CODES.filter((code) => codes.includes(code)), [codes])
  const others = useMemo(
    () => codes.filter((code) => !popular.includes(code)).sort((a, b) => a.localeCompare(b)),
    [codes, popular]
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${label}: ${value}`}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 text-start transition-colors outline-none",
            "hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/35",
            className
          )}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-[11px] font-extrabold text-primary">
            {currencySymbol(value).slice(0, 4)}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-sm font-bold leading-tight">{value}</span>
            <span className="truncate text-[11px] leading-tight text-muted-foreground">{currencyName(value)}</span>
          </span>
          <ChevronsUpDown className="ms-auto size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent align={align} className="w-[min(20rem,calc(100vw-2rem))] p-0">
        <Command>
          <CommandInput placeholder="ابحث بالاسم أو الكود…" />
          <CommandList>
            <CommandEmpty>مفيش عملة بالاسم ده</CommandEmpty>
            {popular.length > 0 && (
              <CommandGroup heading="العملات الشائعة">
                {popular.map((code) => (
                  <CurrencyOption
                    key={code}
                    code={code}
                    selected={code === value}
                    onSelect={() => {
                      onChange(code)
                      setOpen(false)
                    }}
                  />
                ))}
              </CommandGroup>
            )}
            <CommandGroup heading="كل العملات">
              {others.map((code) => (
                <CurrencyOption
                  key={code}
                  code={code}
                  selected={code === value}
                  onSelect={() => {
                    onChange(code)
                    setOpen(false)
                  }}
                />
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

function CurrencyOption({ code, selected, onSelect }: { code: string; selected: boolean; onSelect: () => void }) {
  return (
    <CommandItem value={`${code} ${currencyName(code)}`} onSelect={onSelect}>
      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-secondary text-[10px] font-bold text-muted-foreground">
        {currencySymbol(code).slice(0, 4)}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-sm font-semibold leading-tight">{code}</span>
        <span className="truncate text-[11px] leading-tight text-muted-foreground">{currencyName(code)}</span>
      </span>
      {selected && <Check className="ms-auto size-4 text-primary" />}
    </CommandItem>
  )
}
