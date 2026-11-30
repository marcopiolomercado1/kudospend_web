import Link from "next/link"
import {
  Flame,
  Star,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"

import { TransactionList } from "@/components/transactions/transaction-list"
import { BudgetAlerts } from "@/components/budgets/budget-alerts"
import { getBudgetOverview } from "@/lib/data/budgets"
import { KudosToast } from "@/components/kudos/kudos-toast"
import { buttonVariants } from "@/components/ui/button"
import { getTransactions } from "@/lib/data/transactions"
import { manilaToday, peso } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </div>
      <p className="font-heading text-xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const today = manilaToday()
  const monthStart = `${today.slice(0, 8)}01`
  const yesterday = new Date(new Date(`${today}T00:00:00Z`).getTime() - 864e5)
    .toISOString()
    .slice(0, 10)
  const { data: settled } = await supabase.rpc("settle_last_month")

  const [{ data: profile }, { data: monthTx }, recent, overview] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("points, current_streak, last_log_date")
        .maybeSingle(),
      supabase
        .from("transactions")
        .select("type, amount")
        .gte("date", monthStart),
      getTransactions(5),
      getBudgetOverview(),
    ])

  const sum = (type: string) =>
    (monthTx ?? [])
      .filter((t) => t.type === type)
      .reduce((s, t) => s + Number(t.amount), 0)

  // The stored streak only resets on the next log, so hide it once a day has been missed
  const streak =
    profile?.last_log_date && profile.last_log_date >= yesterday
      ? profile.current_streak
      : 0

  return (
    <div className="flex flex-col gap-6">
      <KudosToast settled={settled} />
      <div>
        <h1 className="font-heading text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">This month so far</p>
      </div>

      <BudgetAlerts rows={overview.rows} daysLeft={overview.daysLeft} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={TrendingDown} label="Spent" value={peso(sum("expense"))} />
        <Stat icon={TrendingUp} label="Income" value={peso(sum("income"))} />
        <Stat icon={Star} label="Kudos" value={String(profile?.points ?? 0)} />
        <Stat
          icon={Flame}
          label="Streak"
          value={`${streak} day${streak === 1 ? "" : "s"}`}
        />
      </div>

      <section className="rounded-xl border bg-card">
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="font-heading font-medium">Recent transactions</h2>
          <Link
            href="/dashboard/transactions"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Add / view all
          </Link>
        </div>
        <TransactionList transactions={recent} />
      </section>
    </div>
  )
}
