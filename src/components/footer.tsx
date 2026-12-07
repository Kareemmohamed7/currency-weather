import { Github, CloudSun, Coins } from "lucide-react"

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/80 bg-card/40">
      <div className="container-page flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
            <Coins className="size-3.5" />
          </span>
          <span>عملات وطقس — واجهة أمامية بـ React وTailwind، بدون سيرفر.</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <a
            href="https://open.er-api.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <Coins className="size-3.5" />
            أسعار الصرف: open.er-api.com
          </a>
          <a
            href="https://open-meteo.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <CloudSun className="size-3.5" />
            الطقس: Open-Meteo
          </a>
          <a
            href="https://github.com/Kareemmohamed7/currency-weather"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <Github className="size-3.5" />
            الكود على GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}
