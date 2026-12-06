"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { kudosDiff, kudosSnapshot } from "@/lib/kudos"
import { createClient } from "@/lib/supabase/server"

export type BillState = { error?: string; success?: boolean } | undefined
export type BillResult = { error?: string } | undefined
export type SettleResult = {
  error?: string
  name?: string
  amount?: number
  points?: number
  badges?: string[]
}

const FREQUENCIES = ["weekly", "monthly", "yearly"]
const DATE = /^\d{4}-\d{2}-\d{2}$/

function parse(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  const amount = Number(formData.get("amount"))
  const categoryId = String(formData.get("category_id") ?? "")
  const frequency = String(formData.get("frequency") ?? "")
  const nextDue = String(formData.get("next_due") ?? "")

  if (!name) return { error: "Give the bill a name." } as const
  if (name.length > 60)
    return { error: "Keep the name under 60 characters." } as const
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Enter an amount greater than 0." } as const
  }
  if (!FREQUENCIES.includes(frequency))
    return { error: "Pick how often it repeats." } as const
  if (!DATE.test(nextDue)) return { error: "Pick the due date." } as const

  return {
    row: {
      name,
      amount,
      category_id: categoryId || null,
      frequency,
      next_due: nextDue,
    },
  } as const
}

export async function createBill(
  _prev: BillState,
  formData: FormData
): Promise<BillState> {
  const parsed = parse(formData)
  if ("error" in parsed) return { error: parsed.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from("bills")
    .insert({ ...parsed.row, anchor_date: parsed.row.next_due })
  if (error) return { error: error.message }

  revalidatePath("/dashboard", "layout")
  return { success: true }
}

export async function updateBill(
  _prev: BillState,
  formData: FormData
): Promise<BillState> {
  const id = String(formData.get("id") ?? "")
  if (!id) return { error: "Bill not found." }

  const parsed = parse(formData)
  if ("error" in parsed) return { error: parsed.error }

  const supabase = await createClient()
  const { data: existing } = await supabase
    .from("bills")
    .select("frequency, next_due, anchor_date")
    .eq("id", id)
    .maybeSingle()
  if (!existing) return { error: "Bill not found." }

  // only re-anchor the schedule when the date or frequency actually changed
  const changedSchedule =
    parsed.row.next_due !== existing.next_due ||
    parsed.row.frequency !== existing.frequency
  const anchor_date = changedSchedule
    ? parsed.row.next_due
    : existing.anchor_date

  const { error } = await supabase
    .from("bills")
    .update({ ...parsed.row, anchor_date })
    .eq("id", id)
  if (error) return { error: error.message }

  revalidatePath("/dashboard", "layout")
  redirect("/dashboard/bills")
}

export async function settleBill(
  billId: string,
  due: string,
  pay: boolean
): Promise<SettleResult> {
  const supabase = await createClient()
  const before = pay ? await kudosSnapshot(supabase) : null

  const { data, error } = await supabase.rpc("settle_bill", {
    p_bill_id: billId,
    p_due: due,
    p_pay: pay,
  })
  if (error) return { error: error.message }

  const result = data as { name: string; amount: number }
  const earned = before
    ? kudosDiff(before, await kudosSnapshot(supabase))
    : null

  revalidatePath("/dashboard", "layout")
  return {
    name: result.name,
    amount: Number(result.amount),
    points: earned?.points ?? 0,
    badges: earned?.badges ?? [],
  }
}

export async function setBillActive(
  id: string,
  active: boolean
): Promise<BillResult> {
  const supabase = await createClient()
  const { error } = await supabase.from("bills").update({ active }).eq("id", id)
  if (error) return { error: error.message }

  revalidatePath("/dashboard", "layout")
  return undefined
}

export async function deleteBill(id: string): Promise<BillResult> {
  const supabase = await createClient()
  const { error } = await supabase.from("bills").delete().eq("id", id)
  if (error) return { error: error.message }

  revalidatePath("/dashboard", "layout")
  return undefined
}
