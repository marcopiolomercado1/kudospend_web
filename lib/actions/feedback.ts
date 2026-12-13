"use server"

import { headers } from "next/headers"

import { createClient } from "@/lib/supabase/server"

export type FeedbackState = { error?: string; success?: boolean } | undefined

const TYPES = ["bug", "idea", "other"]

export async function sendFeedback(
  _prev: FeedbackState,
  formData: FormData
): Promise<FeedbackState> {
  const type = String(formData.get("type") ?? "")
  const message = String(formData.get("message") ?? "").trim()
  const contactOk = formData.get("contact_ok") === "on"
  const from = String(formData.get("page") ?? "")
  const screen = String(formData.get("screen") ?? "").slice(0, 40)

  if (!TYPES.includes(type))
    return { error: "Pick what kind of feedback this is." }
  if (!message) return { error: "Write a message first." }
  if (message.length > 2000)
    return { error: "Please keep it under 2,000 characters." }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: "You're signed out. Log in again." }

  const userAgent = (await headers()).get("user-agent")?.slice(0, 400) ?? null

  const { error } = await supabase.from("feedback").insert({
    type,
    message,
    contact_ok: contactOk,
    contact_email: contactOk ? (user.email ?? null) : null,
    page:
      from.startsWith("/") && !from.startsWith("//")
        ? from.slice(0, 300)
        : null,
    user_agent: userAgent,
    screen: screen || null,
  })
  if (error) return { error: error.message }

  return { success: true }
}
