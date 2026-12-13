import { FileText } from "lucide-react"

import { BudgetSummary } from "@/components/budgets/budget-summary"
import { OverviewCard } from "@/components/dashboard/overview-card"
import { YearChart } from "@/components/dashboard/year-chart"
import { EmptyState } from "@/components/empty-state"
import { PeriodSelector } from "@/components/period-selector"
import { CategoryBreakdown } from "@/components/reports/category-breakdown"
import { PrintButton } from "@/components/reports/print-button"
import { TransactionList } from "@/components/transactions/transaction-list"
import { addDays } from "@/lib/bills"
import { getBudgetOverview } from "@/lib/data/budgets"
import { getPeriodSummary } from "@/lib/data/summary"
import { getTransactions } from "@/lib/data/transactions"
import { manilaToday, shortDate } from "@/lib/format"
import { getMoney } from "@/lib/data/currency"
import { comparePeriod, resolvePeriod } from "@/lib/period"
import { cn } from "@/lib/utils"

function Tile({
  label,
  value,
  sub,
  className,
}: {
  label: string
  value: string
  sub?: string
  className?: string
}) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border bg-card p-4 print:break-inside-avoid">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-heading text-xl font-semibold tabular-nums",
          className
        )}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[]; year?: string | string[] }>
}) {
  const { money, code } = await getMoney()
  const today = manilaToday()
  const period = resolvePeriod(await searchParams, today)
  const compare = comparePeriod(period, today)

  // budgets are monthly; for a past month, look at it as of its last day
  const budgetDate = period.isCurrent ? today : addDays(period.end, -1)

  const [summary, prev, top, budgets] = await Promise.all([
    getPeriodSummary(period.start, period.end),
    getPeriodSummary(compare.start, compare.end),
    getTransactions(
      5,
      { start: period.start, end: period.end },
      { type: "expense", sort: "amount" }
    ),
    period.kind === "month"
      ? getBudgetOverview(budgetDate)
      : Promise.resolve(null),
  ])

  const hasActivity =
    summary.income + summary.expenses + summary.deposits + summary.withdrawals >
    0

  const savingsRate =
    summary.income > 0
      ? Math.round((summary.savings / summary.income) * 100)
      : null
  const expenseChange =
    prev.expenses > 0
      ? Math.round(((summary.expenses - prev.expenses) / prev.expenses) * 100)
      : null
  const compareText = compare.partial
    ? `same point last ${period.kind}`
    : compare.label
  const topCategory = summary.by_category[0]
  const topShare =
    topCategory && summary.expenses > 0
      ? Math.round((topCategory.total / summary.expenses) * 100)
      : null

  const hasBudgets = !!budgets && budgets.rows.some((r) => r.budget)

  return (
    <div className="flex flex-col gap-6">
      {/* printed header (only appears in the PDF) */}
      <div className="hidden print:block">
        <p className="text-xs text-muted-foreground">
          Kudospend · Financial report
        </p>
        <h1 className="font-heading text-2xl font-semibold">{period.label}</h1>
        <p className="text-xs text-muted-foreground">
          Generated {shortDate(today)}, {today.slice(0, 4)}
        </p>
        <p className="text-xs text-muted-foreground">Amounts in {code}</p>
      </div>

      <div className="flex flex-col gap-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-semibold">Reports</h1>
          <PrintButton />
        </div>
        <PeriodSelector period={period} basePath="/dashboard/reports" />
      </div>

      <OverviewCard
        summary={summary}
        title={
          period.kind === "month"
            ? "Monthly financial overview"
            : "Yearly financial overview"
        }
      />

      {!hasActivity ? (
        <section className="rounded-xl border bg-card">
          <EmptyState
            icon={FileText}
            title={`No activity in ${period.label}`}
            description="Once you log income, expenses, or savings for this period, the breakdown shows up here."
          />
        </section>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Tile
              label="Savings rate"
              value={savingsRate === null ? "—" : `${savingsRate}%`}
              sub={
                savingsRate === null
                  ? "Add income to see this"
                  : `${money(summary.savings)} net saved`
              }
              className="text-primary"
            />
            <Tile
              label={`Expenses vs ${compareText}`}
              value={
                expenseChange === null
                  ? "—"
                  : `${expenseChange > 0 ? "+" : expenseChange < 0 ? "−" : ""}${Math.abs(expenseChange)}%`
              }
              sub={
                expenseChange === null
                  ? "Nothing to compare yet"
                  : `${money(summary.expenses)} vs ${money(prev.expenses)}`
              }
              className={
                expenseChange === null || expenseChange === 0
                  ? undefined
                  : expenseChange > 0
                    ? "text-amber-500"
                    : "text-emerald-500"
              }
            />
            <Tile
              label="Biggest spending category"
              value={topCategory ? topCategory.name : "—"}
              sub={
                topCategory && topShare !== null
                  ? `${money(topCategory.total)} · ${topShare}% of expenses`
                  : "No expenses yet"
              }
            />
          </div>

          {period.kind === "year" && (
            <YearChart
              months={summary.by_month}
              year={period.label}
              currentMonth={
                period.isCurrent ? `${today.slice(0, 8)}01` : undefined
              }
            />
          )}

          <section className="rounded-xl border bg-card">
            <div className="border-b p-4">
              <h2 className="font-heading font-medium">Where the money went</h2>
              <p className="text-xs text-muted-foreground">
                Expenses by category. Tap one with subcategories to see the
                split.
              </p>
            </div>
            <CategoryBreakdown
              categories={summary.by_category}
              total={summary.expenses}
            />
          </section>

          {hasBudgets && budgets && (
            <section className="rounded-xl border bg-card print:break-inside-avoid">
              <h2 className="border-b p-4 font-heading font-medium">Budgets</h2>
              <BudgetSummary rows={budgets.rows} />
            </section>
          )}

          <section className="rounded-xl border bg-card print:break-inside-avoid">
            <h2 className="border-b p-4 font-heading font-medium">
              Largest expenses
            </h2>
            <TransactionList
              transactions={top}
              empty={{ title: "No expenses in this period" }}
            />
          </section>
        </>
      )}
    </div>
  )
}
