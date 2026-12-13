import { Target } from "lucide-react"
import { EmptyState } from "@/components/empty-state"
import { BudgetAlerts } from "@/components/budgets/budget-alerts"
import { BudgetItem } from "@/components/budgets/budget-item"
import { ProgressBar } from "@/components/budgets/progress-bar"
import { Button } from "@/components/ui/button"
import { copyLastMonthBudgets } from "@/lib/actions/budgets"
import { getBudgetOverview } from "@/lib/data/budgets"
import { getMoney } from "@/lib/data/currency"

export default async function BudgetsPage() {
  const { money } = await getMoney()
  const { rows, label, daysLeft, canCopy } = await getBudgetOverview()

  const budgeted = rows.filter((r) => r.budget)
  const totalBudget = budgeted.reduce((s, r) => s + (r.budget ?? 0), 0)
  const totalSpent = budgeted.reduce((s, r) => s + r.spent, 0)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Budgets</h1>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>

      <BudgetAlerts rows={rows} daysLeft={daysLeft} />

      {canCopy && (
        <form
          action={copyLastMonthBudgets}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4"
        >
          <p className="text-sm text-muted-foreground">
            No budgets set for this month yet. Reuse last month&apos;s?
          </p>
          <Button type="submit" variant="outline" size="sm">
            Copy last month&apos;s budgets
          </Button>
        </form>
      )}

      {budgeted.length > 0 && (
        <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-heading font-medium">Overall</h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              {money(totalSpent)} of {money(totalBudget)}
            </p>
          </div>
          <ProgressBar pct={totalBudget > 0 ? totalSpent / totalBudget : 0} />
        </section>
      )}

      {budgeted.length === 0 && !canCopy && (
        <section className="rounded-xl border bg-card">
          <EmptyState
            icon={Target}
            title="No budgets yet"
            description="Type an amount next to a category below and press Save. You'll get an alert when you reach 80%."
          />
        </section>
      )}

      <section className="rounded-xl border bg-card">
        <h2 className="border-b p-4 font-heading font-medium">By category</h2>
        <ul className="divide-y">
          {rows.map((row) => (
            <BudgetItem key={row.categoryId} row={row} />
          ))}
        </ul>
      </section>
    </div>
  )
}
