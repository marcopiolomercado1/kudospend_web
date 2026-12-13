import type { PeriodSummary } from "@/lib/data/summary"
import { getMoney } from "@/lib/data/currency"
import { cn } from "@/lib/utils"

function Figure({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-heading text-xl font-semibold tabular-nums sm:text-2xl",
          className
        )}
      >
        {value}
      </p>
    </div>
  )
}

function LegendItem({
  color,
  label,
  pct,
}: {
  color: string
  label: string
  pct: number
}) {
  return (
    <span className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className={cn("size-2 rounded-full", color)} />
      {label}: {pct}%
    </span>
  )
}

export async function OverviewCard({
  summary,
  title,
  subtitle,
}: {
  summary: Pick<
    PeriodSummary,
    "income" | "expenses" | "deposits" | "withdrawals" | "available"
  >
  title: string
  subtitle?: string
}) {
  const { clean } = await getMoney()
  const { income, expenses, deposits, withdrawals, available } = summary
  const overspent = available < 0

  // Normal period: the bar is split relative to everything that came in (income + goal withdrawals).
  // Overspent period: relative to everything that went out, so the bar still makes sense.
  const base = overspent ? expenses + deposits : income + withdrawals
  const hasData = base > 0

  const ePct = hasData ? Math.round((expenses / base) * 100) : 0
  const sPct = hasData ? Math.round((deposits / base) * 100) : 0
  const aPct = overspent ? 0 : Math.max(0, 100 - ePct - sPct)
  const width = (n: number) => `${hasData ? (n / base) * 100 : 0}%`

  return (
    <section className="flex flex-col gap-5 rounded-xl border bg-card p-5">
      <div>
        <h2 className="font-heading font-medium">{title}</h2>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-x-4 gap-y-5">
          <Figure
            label="Total income"
            value={clean(income)}
            className="text-emerald-500"
          />
          <Figure
            label="Expenses"
            value={clean(expenses)}
            className="text-destructive"
          />
          <Figure
            label="Savings allocated"
            value={clean(deposits)}
            className="text-primary"
          />
          <Figure
            label={overspent ? "Overspent by" : "Available balance"}
            value={clean(Math.abs(available))}
            className={overspent ? "text-destructive" : "text-emerald-500"}
          />
        </div>
        {withdrawals > 0 && (
          <p className="text-xs text-muted-foreground">
            Available includes {clean(withdrawals)} withdrawn from your goals.
          </p>
        )}
      </div>

      <div className="border-t pt-5">
        <h3 className="mb-3 text-sm font-medium">Where the money went</h3>

        {hasData ? (
          <div className="flex flex-col gap-2">
            <div
              role="img"
              aria-label={
                overspent
                  ? `Expenses ${ePct}%, savings ${sPct}% of what you spent and saved`
                  : `Expenses ${ePct}%, savings ${sPct}%, available ${aPct}% of what came in`
              }
              className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
            >
              {expenses > 0 && (
                <div
                  className="bg-destructive"
                  style={{ width: width(expenses) }}
                />
              )}
              {deposits > 0 && (
                <div
                  className="bg-primary"
                  style={{ width: width(deposits) }}
                />
              )}
              {!overspent && available > 0 && (
                <div
                  className="bg-emerald-500"
                  style={{ width: width(available) }}
                />
              )}
            </div>

            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
              <LegendItem color="bg-destructive" label="Expenses" pct={ePct} />
              <LegendItem color="bg-primary" label="Savings" pct={sPct} />
              {!overspent && (
                <LegendItem
                  color="bg-emerald-500"
                  label="Available"
                  pct={aPct}
                />
              )}
            </div>

            {overspent && (
              <p className="text-xs text-muted-foreground">
                You spent and saved more than you earned this period.
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nothing logged for this period yet.
          </p>
        )}
      </div>
    </section>
  )
}
