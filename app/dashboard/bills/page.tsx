import { CalendarClock } from "lucide-react"

import { BillForm, type EditingBill } from "@/components/bills/bill-form"
import { BillItem } from "@/components/bills/bill-item"
import { EmptyState } from "@/components/empty-state"
import { monthlyEquivalent } from "@/lib/bills"
import { getBills } from "@/lib/data/bills"
import { manilaToday, monthInfo } from "@/lib/format"
import { getMoney } from "@/lib/data/currency"
import { createClient } from "@/lib/supabase/server"

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-heading text-xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

export default async function BillsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string | string[] }>
}) {
  const { money } = await getMoney()
  const supabase = await createClient()
  const today = manilaToday()
  const m = monthInfo(today)
  const sp = await searchParams
  const editId = Array.isArray(sp.edit) ? sp.edit[0] : sp.edit

  const [bills, catRes] = await Promise.all([
    getBills(),
    supabase
      .from("categories")
      .select("id, name, parent_id")
      .eq("type", "expense")
      .order("name"),
  ])

  const active = bills.filter((b) => b.active) // already sorted by next due date
  const paused = bills.filter((b) => !b.active)
  const editing = editId ? bills.find((b) => b.id === editId) : undefined

  const perMonth = active.reduce(
    (s, b) => s + monthlyEquivalent(b.amount, b.frequency),
    0
  )
  const dueByMonthEnd = active
    .filter((b) => b.next_due < m.nextStart)
    .reduce((s, b) => s + b.amount, 0)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Bills</h1>
        <p className="text-sm text-muted-foreground">
          Recurring payments you confirm as you pay them
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Stat label="Costs per month (average)" value={money(perMonth)} />
        <Stat
          label={`Still due by end of ${m.label.split(" ")[0]}`}
          value={money(dueByMonthEnd)}
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-heading font-medium">
            {editing ? "Edit bill" : "New bill"}
          </h2>
          <BillForm
            key={editing?.id ?? "new"}
            categories={catRes.data ?? []}
            today={today}
            editing={editing as EditingBill | undefined}
          />
        </section>

        <section className="rounded-xl border bg-card">
          <h2 className="border-b p-4 font-heading font-medium">Your bills</h2>
          {bills.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No bills yet"
              description="Add things like Netflix, rent, or your phone plan. You'll see them here when they're due and can log each payment in one tap."
            />
          ) : (
            <ul className="divide-y">
              {[...active, ...paused].map((b) => (
                <BillItem key={b.id} bill={b} editing={b.id === editing?.id} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
