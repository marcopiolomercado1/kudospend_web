import { ProgressBar } from "@/components/budgets/progress-bar"
import { budgetPct } from "@/lib/budget-status"
import type { BudgetRow } from "@/lib/data/budgets"
import { getMoney } from "@/lib/data/currency"

export async function BudgetSummary({ rows }: { rows: BudgetRow[] }) {
  const { money } = await getMoney()
  const budgeted = rows.filter((r) => r.budget)

  return (
    <ul className="divide-y">
      {budgeted.map((r) => {
        const budget = r.budget ?? 0
        return (
          <li key={r.categoryId} className="flex flex-col gap-2 p-4">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-medium">{r.name}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                {money(r.spent)} of {money(budget)} ·{" "}
                {r.spent <= budget
                  ? `${money(budget - r.spent)} left`
                  : `${money(r.spent - budget)} over`}
              </p>
            </div>
            <ProgressBar pct={budgetPct(r)} />
          </li>
        )
      })}
    </ul>
  )
}
