import Link from "next/link"

import { BillActions } from "@/components/bills/bill-actions"
import { addDays, dueStatus } from "@/lib/bills"
import { getBills } from "@/lib/data/bills"
import { manilaToday } from "@/lib/format"
import { cn } from "@/lib/utils"
import { getMoney } from "@/lib/data/currency"

const TONE = {
  overdue: "text-destructive",
  soon: "text-amber-500",
  later: "text-muted-foreground",
} as const

export async function UpcomingBills() {
  const { money } = await getMoney()
  const bills = await getBills()
  const horizon = addDays(manilaToday(), 7)
  const due = bills.filter((b) => b.active && b.next_due <= horizon)

  if (due.length === 0) return null

  return (
    <section className="rounded-xl border bg-card">
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="font-heading font-medium">Bills due soon</h2>
        <Link
          href="/dashboard/bills"
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          All bills
        </Link>
      </div>

      <ul className="divide-y">
        {due.map((b) => {
          const status = dueStatus(b.next_due)
          return (
            <li
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {b.name}{" "}
                  <span className="font-normal text-muted-foreground">
                    · {money(b.amount)}
                  </span>
                </p>
                <p className={cn("text-xs", TONE[status.tone])}>
                  {status.text}
                </p>
              </div>
              <BillActions
                id={b.id}
                name={b.name}
                nextDue={b.next_due}
                active
                compact
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
