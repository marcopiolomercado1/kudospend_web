import { TriangleAlert } from "lucide-react"

import { budgetLevel, budgetPct } from "@/lib/budget-status"
import type { BudgetRow } from "@/lib/data/budgets"
import { getMoney } from "@/lib/data/currency"

export async function BudgetAlerts({
  rows,
  daysLeft,
}: {
  rows: BudgetRow[]
  daysLeft: number
}) {
  const { money } = await getMoney()
  const alerts = rows.filter((r) => budgetLevel(r) !== "ok")
  if (alerts.length === 0) return null

  return (
    <div
      role="status"
      className="flex flex-col gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4"
    >
      {alerts.map((r) => (
        <p key={r.categoryId} className="flex items-start gap-2 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-500" />
          {budgetLevel(r) === "over"
            ? `${r.name} is over budget by ${money(r.spent - (r.budget ?? 0))}.`
            : `You've used ${Math.round(budgetPct(r) * 100)}% of your ${r.name} budget with ${daysLeft} day${daysLeft === 1 ? "" : "s"} left.`}
        </p>
      ))}
    </div>
  )
}
