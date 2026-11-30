import { Trash2 } from "lucide-react"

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
        const category = t.categories?.name ?? "Uncategorized"
        const Icon = getCategoryIcon(t.categories?.name ?? "")
        const isExpense = t.type === "expense"

        return (
          <li key={t.id} className="flex items-center gap-3 p-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Icon className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">
                {t.note ? `${category} · ` : ""}
                {shortDate(t.date)}
              </p>
              <p className="text-xs text-muted-foreground">
                {category} · {shortDate(t.date)}
              </p>
            </div>
            <span
              className={cn(
                "text-sm font-medium tabular-nums",
                !isExpense && "text-emerald-500"
              )}
            >
              {isExpense ? "−" : "+"}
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
