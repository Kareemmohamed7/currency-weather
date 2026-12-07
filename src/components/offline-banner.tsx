import { AnimatePresence, motion } from "motion/react"
import { WifiOff } from "lucide-react"

import { useApp } from "@/lib/app-context"

export function OfflineBanner() {
  const { online } = useApp()

  return (
    <AnimatePresence initial={false}>
      {!online && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="overflow-hidden border-b border-amber-500/30 bg-amber-500/10"
        >
          <div className="container-page flex items-center gap-2 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300 sm:text-sm">
            <WifiOff className="size-4 shrink-0" />
            <span>لا يوجد اتصال بالإنترنت — بنعرض آخر بيانات محفوظة على الجهاز.</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
