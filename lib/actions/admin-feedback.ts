"use server"

import { revalidatePath } from "next/cache"

import { isAdmin } from "@/lib/data/admin"
import { createClient } from "@/lib/supabase/server"

export type AdminResult = { error?: string } | undefined

const STATUSES = ["new", "seen", "planned", "done", "wont"]

export async function setFeedbackStatus(
  id: string,
  status: string
): Promise<AdminResult> {
  if (!(await isAdmin())) return { error: "Not allowed." }
  if (!STATUSES.includes(status)) return { error: "Unknown status." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("feedback")
    .update({ status })
    .eq("id", id)
  if (error) return { error: error.message }

  revalidatePath("/admin/feedback")
  return undefined
}

export async function saveFeedbackNote(
  id: string,
  note: string
): Promise<AdminResult> {
  if (!(await isAdmin())) return { error: "Not allowed." }

  const trimmed = note.trim()
  if (trimmed.length > 2000)
    return { error: "Keep notes under 2,000 characters." }

  const supabase = await createClient()
  const { error } = await supabase
    .from("feedback")
    .update({ admin_note: trimmed || null })
    .eq("id", id)
  if (error) return { error: error.message }

  revalidatePath("/admin/feedback")
  return undefined
}

export async function deleteFeedback(id: string): Promise<AdminResult> {
  if (!(await isAdmin())) return { error: "Not allowed." }

  const supabase = await createClient()
  const { error } = await supabase.from("feedback").delete().eq("id", id)
  if (error) return { error: error.message }

  revalidatePath("/admin/feedback")
  return undefined
}
