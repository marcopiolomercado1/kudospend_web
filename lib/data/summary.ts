import { createClient } from "@/lib/supabase/server"

export type PeriodSummary = {
  income: number
  expenses: number
  deposits: number
  withdrawals: number
  savings: number // net: deposits − withdrawals
  available: number
  by_category: {
    category_id: string | null
    name: string
    total: number // includes children
    direct: number // logged straight to the parent
    children: { category_id: string; name: string; total: number }[]
  }[]
  by_month: {
    month: string
    income: number
    expenses: number
    deposits: number
    withdrawals: number
    savings: number
  }[]
}

const EMPTY: PeriodSummary = {
  income: 0,
  expenses: 0,
  deposits: 0,
  withdrawals: 0,
  savings: 0,
  available: 0,
  by_category: [],
  by_month: [],
}

// start is inclusive, end is exclusive (both YYYY-MM-DD)
export async function getPeriodSummary(
  start: string,
  end: string
): Promise<PeriodSummary> {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc("period_summary", {
    p_start: start,
    p_end: end,
  })

  if (error) {
    console.error("period_summary:", error.message, error.code)
    return EMPTY
  }
  return data as PeriodSummary
}
