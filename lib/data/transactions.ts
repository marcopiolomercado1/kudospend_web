import { createClient } from "@/lib/supabase/server"

export type TransactionRow = {
  id: string
  type: "expense" | "income" | "savings"
  amount: number
  note: string | null
  date: string
  categories: { name: string } | null
  goals: { name: string } | null
}

export async function getTransactions(limit: number) {
  const supabase = await createClient()
  const { data } = await supabase
    .from("transactions")
    .select("id, type, amount, note, date, categories(name), goals(name)")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit)
  return (data ?? []) as unknown as TransactionRow[]
}
