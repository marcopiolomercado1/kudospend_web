import { PeriodSelector } from "@/components/period-selector"
import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionList } from "@/components/transactions/transaction-list"
import { getTransactions } from "@/lib/data/transactions"
import { manilaToday } from "@/lib/format"
import { resolvePeriod } from "@/lib/period"
import { createClient } from "@/lib/supabase/server"

const LIMIT = 100

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[]; year?: string | string[] }>
}) {
  const supabase = await createClient()
  const today = manilaToday()
  const period = resolvePeriod(await searchParams, today)

  const [catRes, goalRes, transactions] = await Promise.all([
    supabase.from("categories").select("id, name, type").order("name"),
    supabase
      .from("goals")
      .select("id, name, saved_amount, target_amount")
      .order("created_at", { ascending: false }),
    getTransactions(LIMIT, { start: period.start, end: period.end }),
  ])
  if (catRes.error)
    console.error("categories:", catRes.error.message, catRes.error.code)
  if (goalRes.error)
    console.error("goals:", goalRes.error.message, goalRes.error.code)

  // only goals that aren't finished can take new savings
  const openGoals = (goalRes.data ?? [])
    .filter((g) => Number(g.saved_amount) < Number(g.target_amount))
    .map((g) => ({ id: g.id, name: g.name }))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h1 className="font-heading text-2xl font-semibold">Transactions</h1>
        <PeriodSelector period={period} basePath="/dashboard/transactions" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-heading font-medium">Add transaction</h2>
          <TransactionForm
            categories={catRes.data ?? []}
            goals={openGoals}
            today={manilaToday()}
          />
        </section>

        <section className="rounded-xl border bg-card">
          <h2 className="border-b p-4 font-heading font-medium">
            {period.label}
          </h2>
          <TransactionList transactions={transactions} deletable />
          {transactions.length === LIMIT && (
            <p className="border-t p-3 text-center text-xs text-muted-foreground">
              Showing the latest {LIMIT} entries.
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
