import Link from "next/link"
import { CalendarClock, Pencil } from "lucide-react"

import { BillActions } from "@/components/bills/bill-actions"
import { buttonVariants } from "@/components/ui/button"
import { dueStatus, FREQUENCY_LABEL } from "@/lib/bills"
import { getCategoryIcon } from "@/lib/category-icons"
import type { BillRow } from "@/lib/data/bills"
import { getMoney } from "@/lib/data/currency"
import { cn } from "@/lib/utils"

const TONE = {
  overdue: "text-destructive",
  soon: "text-amber-500",
  later: "text-muted-foreground",
} as const

export async function BillItem({
  bill,
  editing = false,
}: {
  bill: BillRow
  editing?: boolean
}) {
  const { money } = await getMoney()

  const Icon = bill.category
    ? getCategoryIcon(bill.category.parent ?? bill.category.name)
    : CalendarClock

  const status = bill.active ? dueStatus(bill.next_due) : null

  return (
    <li
      className={cn(
        "flex flex-col gap-3 p-4",
        editing && "bg-muted/50",
        !bill.active && "opacity-70"
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-4" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{bill.name}</p>

          <p className="text-xs text-muted-foreground tabular-nums">
            {money(bill.amount)} · {FREQUENCY_LABEL[bill.frequency]}
            {bill.category
              ? ` · ${bill.category.parent ? `${bill.category.parent} › ` : ""}${bill.category.name}`
              : ""}
          </p>
        </div>

        <Link
          href={`/dashboard/bills?edit=${bill.id}`}
          aria-label={`Edit ${bill.name}`}
          className={buttonVariants({ variant: "ghost", size: "icon" })}
        >
          <Pencil className="size-4" />
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className={cn(
            "text-xs",
            status ? TONE[status.tone] : "text-muted-foreground"
          )}
        >
          {status ? status.text : "Paused"}
        </p>

        <BillActions
          id={bill.id}
          name={bill.name}
          nextDue={bill.next_due}
          active={bill.active}
        />
      </div>
    </li>
  )
}
