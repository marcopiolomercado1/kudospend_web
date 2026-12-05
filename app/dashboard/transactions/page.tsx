import { TransactionForm } from "@/components/transactions/transaction-form"
import { TransactionList } from "@/components/transactions/transaction-list"
import { getTransactions } from "@/lib/data/transactions"
import { manilaToday } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"

export default async function TransactionsPage() {
  const supabase = await createClient()
  const [{ data: categories }, { data: goals }, transactions] =
    await Promise.all([
      supabase.from("categories").select("id, name, type").order("name"),
      supabase
        .from("goals")
        .select("id, name, saved_amount, target_amount")
        .order("created_at", { ascending: false }),
      getTransactions(50),
    ])

  // console.log("Categories response:", categories)

  // only goals that aren't finished can take new savings
  const openGoals = (goals ?? [])
    .filter((g) => Number(g.saved_amount) < Number(g.target_amount))
    .map((g) => ({ id: g.id, name: g.name }))

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-2xl font-semibold">Transactions</h1>

      <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="mb-4 font-heading font-medium">Add transaction</h2>
          <TransactionForm
            categories={categories ?? []}
            goals={openGoals}
            today={manilaToday()}
          />
        </section>

        <section className="rounded-xl border bg-card">
          <h2 className="border-b p-4 font-heading font-medium">Latest</h2>
          <TransactionList transactions={transactions} deletable />
        </section>
      </div>
    </div>
  )
}
