"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { manilaToday } from "@/lib/format"
import { kudosDiff, kudosSnapshot } from "@/lib/kudos"
import { resolvePeriod } from "@/lib/period"
import { createClient } from "@/lib/supabase/server"

export type Kudos = { points: number; streak: number; badges: string[] }
export type TxState =
  { error?: string; success?: boolean; kudos?: Kudos } | undefined

const BASE = "/dashboard/transactions"

function parse(formData: FormData) {
  const amount = Number(formData.get("amount"))
  const type = String(formData.get("type"))
  const categoryId = String(formData.get("category_id") ?? "")
  const goalId = String(formData.get("goal_id") ?? "")
  const date = String(formData.get("date") ?? "")
  const note = String(formData.get("note") ?? "").trim()

  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Enter an amount greater than 0." } as const
  }
  if (type !== "expense" && type !== "income" && type !== "savings") {
    return { error: "Pick expense, income, or savings." } as const
  }
  if (type === "savings" && !goalId)
    return { error: "Pick a goal to save toward." } as const

  return {
    row: {
      type,
      amount,
      category_id: type === "savings" ? null : categoryId || null,
      goal_id: type === "savings" ? goalId : null,
      note: note || null,
      date: date || undefined,
    },
  } as const
}

// Back to the list the user came from, unless the edited date now falls outside that period
function listUrlFor(returnTo: string, date: string) {
  const safe =
    returnTo === BASE || returnTo.startsWith(`${BASE}?`) ? returnTo : BASE
  const sp = new URL(safe, "http://localhost").searchParams
  const period = resolvePeriod(
    { month: sp.get("month") ?? undefined, year: sp.get("year") ?? undefined },
    manilaToday()
  )
  return date >= period.start && date < period.end
    ? `${BASE}${period.query}`
    : `${BASE}?month=${date.slice(0, 7)}`
}

export async function addTransaction(
  _prev: TxState,
  formData: FormData
): Promise<TxState> {
  const parsed = parse(formData)
  if ("error" in parsed) return { error: parsed.error }

  const supabase = await createClient()
  const before = await kudosSnapshot(supabase)

  const { error } = await supabase.from("transactions").insert(parsed.row)
  if (error) return { error: error.message }

  const earned = kudosDiff(before, await kudosSnapshot(supabase))

  revalidatePath("/dashboard", "layout")

  return {
    success: true,
    kudos: earned.points > 0 || earned.badges.length > 0 ? earned : undefined,
  }
}

export async function updateTransaction(
  _prev: TxState,
  formData: FormData
): Promise<TxState> {
  const id = String(formData.get("id") ?? "")
  const returnTo = String(formData.get("return_to") ?? "")
  if (!id) return { error: "Transaction not found." }

  const parsed = parse(formData)
  if ("error" in parsed) return { error: parsed.error }
  if (!parsed.row.date) return { error: "Pick a date." }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("transactions")
    .update(parsed.row)
    .eq("id", id)
    .select("id")
    .maybeSingle()
  if (error) return { error: error.message }
  if (!data) return { error: "Transaction not found." }

  revalidatePath("/dashboard", "layout")
  redirect(listUrlFor(returnTo, parsed.row.date))
}

export async function deleteTransaction(formData: FormData) {
  const id = String(formData.get("id") ?? "")
  if (!id) return

  const supabase = await createClient()
  await supabase.from("transactions").delete().eq("id", id)
  revalidatePath("/dashboard", "layout")
}
