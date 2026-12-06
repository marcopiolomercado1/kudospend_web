"use client"

import { useEffect } from "react"
import { Printer } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"

export function PrintButton() {
  const { theme, resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    let reopened: HTMLDetailsElement[] = []

    const before = () => {
      reopened = Array.from(
        document.querySelectorAll<HTMLDetailsElement>("details:not([open])")
      )
      reopened.forEach((d) => (d.open = true))
    }
    const after = () => {
      reopened.forEach((d) => (d.open = false))
      reopened = []
    }

    window.addEventListener("beforeprint", before)
    window.addEventListener("afterprint", after)
    return () => {
      window.removeEventListener("beforeprint", before)
      window.removeEventListener("afterprint", after)
    }
  }, [])

  function onClick() {
    if (resolvedTheme !== "dark") {
      window.print()
      return
    }

    const previous = theme ?? "system"
    window.addEventListener("afterprint", () => setTheme(previous), {
      once: true,
    })
    setTheme("light")
    // let the light theme paint before the print dialog opens
    setTimeout(() => window.print(), 150)
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onClick}
      className="print:hidden"
    >
      <Printer className="size-4" />
      Save as PDF
    </Button>
  )
}
