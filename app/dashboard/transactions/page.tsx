import { PeriodSelector } from "@/components/period-selector"
import {
  TransactionForm,
  type EditingTransaction,
} from "@/components/transactions/transaction-form"
import { TransactionList } from "@/components/transactions/transaction-list"
import { getTransactions } from "@/lib/data/transactions"
import { manilaToday } from "@/lib/format"
import { resolvePeriod } from "@/lib/period"
import { createClient } from "@/lib/supabase/server"

const LIMIT = 100
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

type SearchParams = {
  month?: string | string[]
  year?: string | string[]
  edit?: string | string[]
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const supabase = await createClient()
  const today = manilaToday()
  const sp = await searchParams
  const period = resolvePeriod(sp, today)
  const editId = Array.isArray(sp.edit) ? sp.edit[0] : sp.edit

  const [catRes, goalRes, transactions, editRes] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, type, parent_id")
      .order("name"),
    supabase
      .from("goals")
      .select("id, name, saved_amount, target_amount")
      .order("created_at", { ascending: false }),
    getTransactions(LIMIT, { start: period.start, end: period.end }),
    editId && UUID.test(editId)
      ? supabase
          .from("transactions")
          .select("id, type, amount, date, note, category_id, goal_id")
          .eq("id", editId)
          .maybeSingle()
      : Promise.resolve(null),
  ])
  if (catRes.error)
    console.error("categories:", catRes.error.message, catRes.error.code)
  if (goalRes.error)
    console.error("goals:", goalRes.error.message, goalRes.error.code)

  const editing = editRes?.data
    ? ({
        ...editRes.data,
        amount: Number(editRes.data.amount),
      } as EditingTransaction)
    : undefined

  // goals that aren't finished can take new savings; keep the entry's own goal even if it's reached
  const openGoals = (goalRes.data ?? [])
    .filter(
      (g) =>
        Number(g.saved_amount) < Number(g.target_amount) ||
        g.id === editing?.goal_id
    )
    .map((g) => ({ id: g.id, name: g.name }))

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <h1 className="font-heading text-2xl font-semibold">Transactions</h1>
        <PeriodSelector period={period} basePath="/dashboard/transactions" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="min-w-0 rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-heading font-medium">
            {editing ? "Edit transaction" : "Add transaction"}
          </h2>
          <TransactionForm
            key={editing?.id ?? "new"}
            categories={catRes.data ?? []}
            goals={(goalRes.data ?? []).map((g) => ({
              id: g.id,
              name: g.name,
              saved: Number(g.saved_amount),
              target: Number(g.target_amount),
            }))}
            today={today}
            editing={editing}
            listHref={`/dashboard/transactions${period.query}`}
          />
        </section>

        <section className="min-w-0 rounded-xl border bg-card">
          <h2 className="border-b p-4 font-heading font-medium">
            {period.label}
          </h2>
          <TransactionList
            transactions={transactions}
            deletable
            editQuery={period.query}
            editingId={editing?.id}
          />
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
