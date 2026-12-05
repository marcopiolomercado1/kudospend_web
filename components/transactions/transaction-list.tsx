import { PiggyBank, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { deleteTransaction } from "@/lib/actions/transactions"
import { getCategoryIcon } from "@/lib/category-icons"
import type { TransactionRow } from "@/lib/data/transactions"
import { peso, shortDate } from "@/lib/format"
import { cn } from "@/lib/utils"

export function TransactionList({
  transactions,
  deletable = false,
}: {
  transactions: TransactionRow[]
  deletable?: boolean
}) {
  if (transactions.length === 0) {
    return (
      <p className="p-6 text-center text-sm text-muted-foreground">
        No transactions yet.
      </p>
    )
  }

  return (
    <ul className="divide-y">
      {transactions.map((t) => {
        const isSavings = t.type === "savings"
        const isIncome = t.type === "income"
        const label = isSavings
          ? t.goals?.name
            ? `Savings · ${t.goals.name}`
            : "Savings"
          : (t.categories?.name ?? "Uncategorized")
        const Icon = isSavings
          ? PiggyBank
          : getCategoryIcon(t.categories?.name ?? "")

        return (
          <li key={t.id} className="flex items-center gap-3 p-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Icon className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{t.note || label}</p>
              <p className="text-xs text-muted-foreground">
                {t.note ? `${label} · ` : ""}
                {shortDate(t.date)}
              </p>
            </div>
            <span
              className={cn(
                "text-sm font-medium tabular-nums",
                isIncome && "text-emerald-500",
                isSavings && "text-primary"
              )}
            >
              {isIncome ? "+" : "−"}
              {peso(Number(t.amount))}
            </span>
            {deletable && (
              <form action={deleteTransaction}>
                <input type="hidden" name="id" value={t.id} />
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon"
                  aria-label="Delete transaction"
                >
                  <Trash2 className="size-4" />
                </Button>
              </form>
            )}
          </li>
        )
      })}
    </ul>
  )
}
