"use server"

import { revalidatePath } from "next/cache"

import { kudosDiff, kudosSnapshot } from "@/lib/kudos"
import { manilaToday } from "@/lib/format"
import { getMoney } from "@/lib/data/currency"
import { createClient } from "@/lib/supabase/server"
import { friendlyDbError } from "@/lib/db-errors"

export type GoalState = { error?: string; success?: boolean } | undefined
export type SaveState =
  | { error?: string; reached?: boolean; points?: number; badges?: string[] }
  | undefined

export async function createGoal(
  _prev: GoalState,
  formData: FormData
): Promise<GoalState> {
  const name = String(formData.get("name") ?? "").trim()
  const target = Number(formData.get("target_amount"))
  const deadline = String(formData.get("deadline") ?? "")

  if (!name) return { error: "Give your goal a name." }
  if (!Number.isFinite(target) || target <= 0) {
    return { error: "Enter a target amount greater than 0." }
  }

  const supabase = await createClient()
  const { error } = await supabase
    .from("goals")
    .insert({ name, target_amount: target, deadline: deadline || null })
  if (error) return { error: error.message }

  revalidatePath("/dashboard", "layout")
  return { success: true }
}

export async function addToGoal(
  _prev: SaveState,
  formData: FormData
): Promise<SaveState> {
  const goalId = String(formData.get("goal_id") ?? "")
  const amount = Number(formData.get("amount"))

  if (!goalId) return { error: "Goal not found." }
  if (!Number.isFinite(amount) || amount <= 0)
    return { error: "Enter an amount greater than 0." }

  const supabase = await createClient()
  const { data: goalBefore } = await supabase
    .from("goals")
    .select("completed_at")
    .eq("id", goalId)
    .maybeSingle()
  if (!goalBefore) return { error: "Goal not found." }

  const before = await kudosSnapshot(supabase)

  const { error } = await supabase
    .from("transactions")
    .insert({ type: "savings", goal_id: goalId, amount, date: manilaToday() })
  if (error) return { error: error.message }

  const [after, { data: goalAfter }] = await Promise.all([
    kudosSnapshot(supabase),
    supabase
      .from("goals")
      .select("completed_at")
      .eq("id", goalId)
      .maybeSingle(),
  ])
  const earned = kudosDiff(before, after)

  revalidatePath("/dashboard", "layout")
  return {
    reached: !goalBefore.completed_at && !!goalAfter?.completed_at,
    points: earned.points,
    badges: earned.badges,
  }
}

export async function deleteGoal(formData: FormData) {
  const id = String(formData.get("id") ?? "")
  if (!id) return

  const supabase = await createClient()
  await supabase.from("goals").delete().eq("id", id)
  revalidatePath("/dashboard", "layout")
}

export type WithdrawState =
  | {
      error?: string
      withdrawn?: number
      spent?: boolean
      points?: number
      badges?: string[]
    }
  | undefined

export async function withdrawFromGoal(
  _prev: WithdrawState,
  formData: FormData
): Promise<WithdrawState> {
  const goalId = String(formData.get("goal_id") ?? "")
  const amount = Number(formData.get("amount"))
  const spent = formData.get("spent") === "on"
  const categoryId = String(formData.get("category_id") ?? "")

  if (!goalId) return { error: "Goal not found." }
  if (!Number.isFinite(amount) || amount <= 0)
    return { error: "Enter an amount greater than 0." }

  const supabase = await createClient()
  const { money } = await getMoney()
  const { data: goal } = await supabase
    .from("goals")
    .select("name, saved_amount")
    .eq("id", goalId)
    .maybeSingle()
  if (!goal) return { error: "Goal not found." }

  const saved = Number(goal.saved_amount)
  if (amount > saved)
    return { error: `You only have ${money(saved)} saved in ${goal.name}.` }

  const date = manilaToday()
  const rows = [
    {
      type: "savings",
      amount: -amount,
      goal_id: goalId,
      category_id: null,
      note: spent ? `Used for ${goal.name}` : null,
      date,
    },
  ]
  if (spent) {
    rows.push({
      type: "expense",
      amount,
      goal_id: null as unknown as string,
      category_id: (categoryId || null) as unknown as null,
      note: `From ${goal.name}`,
      date,
    })
  }

  const before = await kudosSnapshot(supabase)

  // one request = one database statement, so both entries save together or not at all
  const { error } = await supabase.from("transactions").insert(rows)
  if (error) return { error: friendlyDbError(error) }

  const earned = kudosDiff(before, await kudosSnapshot(supabase))

  revalidatePath("/dashboard", "layout")
  return {
    withdrawn: amount,
    spent,
    points: earned.points,
    badges: earned.badges,
  }
}
