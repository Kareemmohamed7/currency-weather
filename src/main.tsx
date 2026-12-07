import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import App from "@/App"
import { ErrorBoundary } from "@/components/error-boundary"
import { ThemeProvider } from "@/hooks/use-theme"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>
)
