import { ArrowDownRight, ArrowUpRight } from "lucide-react"

import { ProgressBar } from "@/components/budgets/progress-bar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { budgetPct } from "@/lib/budget-status"
import { getCategoryIcon } from "@/lib/category-icons"
import type { BudgetRow } from "@/lib/data/budgets"
import { setBudget } from "@/lib/actions/budgets"
import { getMoney } from "@/lib/data/currency"
import { cn } from "@/lib/utils"

function Trend({ current, last }: { current: number; last: number }) {
  const muted = "text-xs text-muted-foreground"
  if (current === 0 && last === 0)
    return <p className={muted}>No spending yet</p>
  if (last === 0)
    return <p className={muted}>Nothing spent at this point last month</p>

  const change = Math.round(((current - last) / last) * 100)
  if (change === 0)
    return <p className={muted}>Same as this point last month</p>

  const up = change > 0
  return (
    <p
      className={cn(
        "flex items-center gap-1 text-xs",
        up ? "text-amber-500" : "text-emerald-500"
      )}
    >
      {up ? (
        <ArrowUpRight className="size-3" />
      ) : (
        <ArrowDownRight className="size-3" />
      )}
      {Math.abs(change)}% vs same point last month
    </p>
  )
}

export async function BudgetItem({ row }: { row: BudgetRow }) {
  const { money } = await getMoney()
  const Icon = getCategoryIcon(row.name)
  const pct = budgetPct(row)

  return (
    <li className="flex flex-col gap-3 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-4" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{row.name}</p>
          <Trend current={row.spent} last={row.lastSpent} />
        </div>

        <form
          key={`${row.categoryId}-${row.budget ?? "none"}`}
          action={setBudget}
          className="ml-auto flex items-center gap-2"
        >
          <input type="hidden" name="category_id" value={row.categoryId} />
          <Input
            name="amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="1"
            defaultValue={row.budget ?? ""}
            placeholder="Set budget"
            aria-label={`${row.name} monthly budget`}
            className="w-28"
          />
          <Button type="submit" size="sm" variant="outline">
            Save
          </Button>
        </form>
      </div>

      {row.budget ? (
        <div className="flex flex-col gap-1.5">
          <ProgressBar pct={pct} />
          <p className="text-xs text-muted-foreground">
            {money(row.spent)} of {money(row.budget)} ·{" "}
            {row.spent <= row.budget
              ? `${money(row.budget - row.spent)} left`
              : `${money(row.spent - row.budget)} over`}
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          Spent {money(row.spent)} this month · no budget set
        </p>
      )}
    </li>
  )
}
