import type { PeriodSummary } from "@/lib/data/summary"
import { getMoney } from "@/lib/data/currency"
import { cn } from "@/lib/utils"

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

function Dot({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className={cn("size-2 rounded-full", className)} />
      {label}
    </span>
  )
}

export async function YearChart({
  months,
  year,
  currentMonth,
}: {
  months: PeriodSummary["by_month"]
  year: string
  currentMonth?: string // "YYYY-MM-01", only passed when viewing the current year
}) {
  const { clean } = await getMoney()
  const max = Math.max(0, ...months.flatMap((m) => [m.income, m.expenses]))
  const monthIndex = (m: string) => Number(m.slice(5, 7)) - 1

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading font-medium">Month by month</h2>
        <div className="flex gap-4">
          <Dot className="bg-emerald-500" label="Income" />
          <Dot className="bg-destructive" label="Expenses" />
        </div>
      </div>

      {max === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nothing logged for {year} yet.
        </p>
      ) : (
        <>
          <div aria-hidden className="flex flex-col gap-2">
            <div className="relative mt-5 border-t border-dashed">
              <span className="absolute -top-5 left-0 text-[10px] text-muted-foreground tabular-nums">
                {clean(max)}
              </span>

              <div className="flex h-40 items-end gap-1 border-b sm:gap-2">
                {months.map((m) => (
                  <div
                    key={m.month}
                    title={`${MONTHS[monthIndex(m.month)]} ${year} · Income ${clean(m.income)} · Expenses ${clean(m.expenses)} · Savings ${clean(m.savings)}`}
                    className="flex h-full flex-1 items-end justify-center gap-0.5"
                  >
                    <div
                      className="w-2 rounded-t-sm bg-emerald-500 sm:w-4"
                      style={{
                        height: `${(m.income / max) * 100}%`,
                        minHeight: m.income > 0 ? 2 : 0,
                      }}
                    />
                    <div
                      className="w-2 rounded-t-sm bg-destructive sm:w-4"
                      style={{
                        height: `${(m.expenses / max) * 100}%`,
                        minHeight: m.expenses > 0 ? 2 : 0,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-1 sm:gap-2">
              {months.map((m) => (
                <span
                  key={m.month}
                  className={cn(
                    "flex-1 text-center text-[10px] text-muted-foreground sm:text-xs",
                    currentMonth !== undefined &&
                      m.month > currentMonth &&
                      "opacity-40",
                    m.month === currentMonth && "font-medium text-foreground"
                  )}
                >
                  <span className="sm:hidden">
                    {MONTHS[monthIndex(m.month)][0]}
                  </span>
                  <span className="hidden sm:inline">
                    {MONTHS[monthIndex(m.month)]}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* the bars are visual only, so screen readers get the same numbers as a table */}
          <table className="sr-only">
            <caption>Income, expenses and savings by month, {year}</caption>
            <thead>
              <tr>
                <th>Month</th>
                <th>Income</th>
                <th>Expenses</th>
                <th>Savings</th>
              </tr>
            </thead>
            <tbody>
              {months.map((m) => (
                <tr key={m.month}>
                  <td>{MONTHS[monthIndex(m.month)]}</td>
                  <td>{clean(m.income)}</td>
                  <td>{clean(m.expenses)}</td>
                  <td>{clean(m.savings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}
