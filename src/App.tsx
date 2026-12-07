import { AnimatePresence, motion } from "motion/react"

import { AppHeader } from "@/components/app-header"
import { Footer } from "@/components/footer"
import { OfflineBanner } from "@/components/offline-banner"
import { AppProvider, useApp } from "@/lib/app-context"
import { CurrencyPage } from "@/pages/currency-page"
import { FavoritesPage } from "@/pages/favorites-page"
import { WeatherPage } from "@/pages/weather-page"

function Shell() {
  const { page } = useApp()

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <OfflineBanner />

      <main className="flex-1 py-6 sm:py-8">
        <div className="container-page">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {page === "currency" && <CurrencyPage />}
              {page === "weather" && <WeatherPage />}
              {page === "favorites" && <FavoritesPage />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
