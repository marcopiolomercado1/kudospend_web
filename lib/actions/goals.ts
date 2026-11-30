"use server"

import { revalidatePath } from "next/cache"

import { kudosDiff, kudosSnapshot } from "@/lib/kudos"
import { createClient } from "@/lib/supabase/server"

export type GoalState = { error?: string; success?: boolean } | undefined
export type SaveState =
  { error?: string; points?: number; badges?: string[] } | undefined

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
  const { data: goal } = await supabase
    .from("goals")
    .select("saved_amount")
    .eq("id", goalId)
    .maybeSingle()
  if (!goal) return { error: "Goal not found." }

  const before = await kudosSnapshot(supabase)

  const { error } = await supabase
    .from("goals")
    .update({
      saved_amount:
        Math.round((Number(goal.saved_amount) + amount) * 100) / 100,
    })
    .eq("id", goalId)
  if (error) return { error: error.message }

  const earned = kudosDiff(before, await kudosSnapshot(supabase))

  revalidatePath("/dashboard", "layout")
  return { points: earned.points, badges: earned.badges }
}

export async function deleteGoal(formData: FormData) {
  const id = String(formData.get("id") ?? "")
  if (!id) return

  const supabase = await createClient()
  await supabase.from("goals").delete().eq("id", id)
  revalidatePath("/dashboard", "layout")
}
