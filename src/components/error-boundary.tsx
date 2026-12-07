import { Component, type ErrorInfo, type ReactNode } from "react"
import { TriangleAlert } from "lucide-react"

import { Button } from "@/components/ui/button"

type Props = { children: ReactNode }
type State = { hasError: boolean }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error", error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-destructive/10 text-destructive">
            <TriangleAlert className="size-7" />
          </span>
          <div>
            <h1 className="text-lg font-bold">حصل خطأ غير متوقع</h1>
            <p className="mt-1 max-w-[40ch] text-sm text-muted-foreground">
              جرب إعادة تحميل الصفحة. بياناتك المحفوظة على الجهاز مش هتتأثر.
            </p>
          </div>
          <Button onClick={() => window.location.reload()}>إعادة تحميل</Button>
        </div>
      )
    }
    return this.props.children
  }
}
