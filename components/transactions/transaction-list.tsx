import Link from "next/link"
import { Pencil, PiggyBank, Receipt } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { DeleteTransactionForm } from "@/components/transactions/delete-transaction-form"
import { buttonVariants } from "@/components/ui/button"
import { getCategoryIcon } from "@/lib/category-icons"
import type { TransactionRow } from "@/lib/data/transactions"
import { shortDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getMoney } from "@/lib/data/currency"

export async function TransactionList({
  transactions,
  deletable = false,
  editQuery,
  editingId,
  empty,
}: {
  transactions: TransactionRow[]
  deletable?: boolean
  editQuery?: string // the current period query, e.g. "?month=2026-12"; enables the edit link
  editingId?: string
  empty?: {
    title: string
    description?: string
    action?: { href: string; label: string }
  }
}) {
  const { money } = await getMoney()

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        title={empty?.title ?? "No transactions yet"}
        description={empty?.description}
        action={empty?.action}
      />
    )
  }

  return (
    <ul className="divide-y">
      {transactions.map((t) => {
        const amount = Number(t.amount)
        const isSavings = t.type === "savings"
        const isWithdrawal = isSavings && amount < 0
        const isIncome = t.type === "income"

        const label = isSavings
          ? `${isWithdrawal ? "Withdrawal" : "Savings"}${t.goals?.name ? ` · ${t.goals.name}` : ""}`
          : t.category?.parent
            ? `${t.category.parent} › ${t.category.name}`
            : (t.category?.name ?? "Uncategorized")
        const Icon = isSavings
          ? PiggyBank
          : getCategoryIcon(t.category?.parent ?? t.category?.name ?? "")

        const deleteMessage = isWithdrawal
          ? "Delete this withdrawal? The money goes back into the goal."
          : isSavings
            ? "Delete this savings entry? The goal's saved amount will go down."
            : "Delete this transaction?"

        return (
          <li
            key={t.id}
            className={cn(
              "flex items-center gap-2 p-3 sm:gap-3 sm:p-4",
              t.id === editingId && "bg-muted/50"
            )}
          >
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
                "shrink-0 text-sm font-medium tabular-nums",
                isIncome && "text-emerald-500",
                isSavings && "text-primary"
              )}
            >
              {isIncome || isWithdrawal ? "+" : "−"}
              {money(Math.abs(amount))}
            </span>

            {editQuery && (
              <Link
                href={`/dashboard/transactions${editQuery}&edit=${t.id}`}
                aria-label="Edit transaction"
                className={buttonVariants({ variant: "ghost", size: "icon" })}
              >
                <Pencil className="size-4" />
              </Link>
            )}

            {deletable && (
              <DeleteTransactionForm id={t.id} message={deleteMessage} />
            )}
          </li>
        )
      })}
    </ul>
  )
}
