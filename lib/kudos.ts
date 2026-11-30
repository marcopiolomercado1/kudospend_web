import type { createClient } from "@/lib/supabase/server"

type Supabase = Awaited<ReturnType<typeof createClient>>

export async function kudosSnapshot(supabase: Supabase) {
  const [{ data: profile }, { data: badges }] = await Promise.all([
    supabase.from("profiles").select("points, current_streak").maybeSingle(),
    supabase.from("user_badges").select("badge_id, badges(name)"),
  ])

  const rows = (badges ?? []) as unknown as {
    badge_id: string
    badges: { name: string } | null
  }[]

  return {
    points: profile?.points ?? 0,
    streak: profile?.current_streak ?? 0,
    badges: new Map(
      rows.map((b) => [b.badge_id, b.badges?.name ?? "New badge"])
    ),
  }
}

export type KudosSnapshot = Awaited<ReturnType<typeof kudosSnapshot>>

export function kudosDiff(before: KudosSnapshot, after: KudosSnapshot) {
  return {
    points: after.points - before.points,
    streak: after.streak,
    badges: Array.from(after.badges)
      .filter(([id]) => !before.badges.has(id))
      .map(([, name]) => name),
  }
}
