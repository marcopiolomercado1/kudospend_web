import Link from "next/link"
import { ChevronLeft, ChevronRight, Download } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import type { Period } from "@/lib/period"
import { cn } from "@/lib/utils"

export function PeriodSelector({
  period,
  basePath,
}: {
  period: Period
  basePath: string
}) {
  const href = (query: string) => `${basePath}${query}`
  const arrow = buttonVariants({ variant: "outline", size: "icon" })

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <div className="flex items-center gap-1">
        <Link
          href={href(period.prevQuery)}
          aria-label={`Previous ${period.kind}`}
          className={arrow}
        >
          <ChevronLeft className="size-4" />
        </Link>

        <span className="min-w-36 text-center text-sm font-medium tabular-nums">
          {period.label}
        </span>

        {period.nextQuery ? (
          <Link
            href={href(period.nextQuery)}
            aria-label={`Next ${period.kind}`}
            className={arrow}
          >
            <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span
            aria-hidden
            className={cn(arrow, "pointer-events-none opacity-40")}
          >
            <ChevronRight className="size-4" />
          </span>
        )}
      </div>

      {!period.isCurrent && (
        <Link
          href={href(period.currentQuery)}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          This {period.kind}
        </Link>
      )}

      <div className="flex items-center gap-2 sm:ml-auto">
        <a
          href={`/dashboard/export${period.query}`}
          download
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Download className="size-4" />
          Export CSV
        </a>

        <div
          role="group"
          aria-label="Period type"
          className="flex rounded-md border p-0.5"
        >
          {(["month", "year"] as const).map((k) => (
            <Link
              key={k}
              href={href(period.toggle[k])}
              aria-current={period.kind === k ? "true" : undefined}
              className={cn(
                "rounded px-3 py-1 text-sm capitalize transition-colors",
                period.kind === k
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {k}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
