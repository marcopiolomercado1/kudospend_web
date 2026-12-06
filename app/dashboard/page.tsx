import Link from "next/link"
import { Flame, Star, type LucideIcon } from "lucide-react"

import { UpcomingBills } from "@/components/dashboard/upcoming-bills"
import { Checklist } from "@/components/dashboard/checklist"
import { getOnboarding } from "@/lib/data/onboarding"
import { YearChart } from "@/components/dashboard/year-chart"
import { BudgetAlerts } from "@/components/budgets/budget-alerts"
import { OverviewCard } from "@/components/dashboard/overview-card"
import { KudosToast } from "@/components/kudos/kudos-toast"
import { PeriodSelector } from "@/components/period-selector"
import { TransactionList } from "@/components/transactions/transaction-list"
import { buttonVariants } from "@/components/ui/button"
import { getBudgetOverview } from "@/lib/data/budgets"
import { getPeriodSummary } from "@/lib/data/summary"
import { getTransactions } from "@/lib/data/transactions"
import { manilaToday } from "@/lib/format"
import { resolvePeriod } from "@/lib/period"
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

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[]; year?: string | string[] }>
}) {
  const supabase = await createClient()
  const today = manilaToday()
  const period = resolvePeriod(await searchParams, today)
  const range = { start: period.start, end: period.end }
  const yesterday = new Date(new Date(`${today}T00:00:00Z`).getTime() - 864e5)
    .toISOString()
    .slice(0, 10)

  // budget alerts only make sense for the month we're actually in
  const showAlerts = period.kind === "month" && period.isCurrent

  // settle last month's budget kudos first so the profile read below sees them
  const { data: settled } = await supabase.rpc("settle_last_month")

  const [{ data: profile }, summary, recent, overview, onboarding] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("points, current_streak, last_log_date")
        .maybeSingle(),
      getPeriodSummary(period.start, period.end),
      getTransactions(5, range),
      showAlerts ? getBudgetOverview() : Promise.resolve(null),
      getOnboarding(),
    ])

  // The stored streak only resets on the next log, so hide it once a day has been missed
  const streak =
    profile?.last_log_date && profile.last_log_date >= yesterday
      ? profile.current_streak
      : 0

  return (
    <div className="flex flex-col gap-6">
      <KudosToast settled={settled} />

      <div className="flex flex-col gap-4">
        <h1 className="font-heading text-2xl font-semibold">Dashboard</h1>
        <PeriodSelector period={period} basePath="/dashboard" />
      </div>

      <Checklist status={onboarding} />

      {overview && (
        <BudgetAlerts rows={overview.rows} daysLeft={overview.daysLeft} />
      )}
      {showAlerts && <UpcomingBills />}

      <OverviewCard
        summary={summary}
        title={
          period.kind === "month"
            ? "Monthly financial overview"
            : "Yearly financial overview"
        }
      />

      {period.kind === "year" && (
        <YearChart
          months={summary.by_month}
          year={period.label}
          currentMonth={period.isCurrent ? `${today.slice(0, 8)}01` : undefined}
        />
      )}

      <div className="grid grid-cols-2 gap-4">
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
            href={`/dashboard/transactions${period.query}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Add / view all
          </Link>
        </div>
        <TransactionList
          transactions={recent}
          empty={
            onboarding.transaction
              ? { title: `No transactions in ${period.label}` }
              : {
                  title: "No transactions yet",
                  description:
                    "Log your first expense, income, or savings to start earning kudos.",
                  action: {
                    href: "/dashboard/transactions",
                    label: "Add transaction",
                  },
                }
          }
        />
      </section>
    </div>
  )
}
