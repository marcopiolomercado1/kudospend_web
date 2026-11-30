import { Lock } from "lucide-react"

import { badgeIcon, badgeOrder } from "@/lib/badge-meta"
import { shortDate } from "@/lib/format"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

export default async function BadgesPage() {
  const supabase = await createClient()

  const [{ data: badges }, { data: earned }, { data: profile }] =
    await Promise.all([
      supabase.from("badges").select("id, code, name, description"),
      supabase.from("user_badges").select("badge_id, earned_at"),
      supabase.from("profiles").select("points, longest_streak").maybeSingle(),
    ])

  const earnedAt = new Map(
    (earned ?? []).map((e) => [e.badge_id, e.earned_at as string])
  )
  const sorted = [...(badges ?? [])].sort(
    (a, b) => badgeOrder(a.code) - badgeOrder(b.code)
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Badges</h1>
        <p className="text-sm text-muted-foreground">
          {earnedAt.size} of {sorted.length} unlocked · {profile?.points ?? 0}{" "}
          kudos · best streak {profile?.longest_streak ?? 0} day
          {profile?.longest_streak === 1 ? "" : "s"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((b) => {
          const when = earnedAt.get(b.id)
          const Icon = badgeIcon(b.code)

          return (
            <div
              key={b.id}
              className={cn(
                "flex items-start gap-4 rounded-xl border bg-card p-5",
                !when && "opacity-60"
              )}
            >
              <div
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-lg",
                  when
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {when ? (
                  <Icon className="size-5" />
                ) : (
                  <Lock className="size-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="font-heading font-medium">{b.name}</p>
                <p className="text-sm text-muted-foreground">{b.description}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {when ? `Unlocked ${shortDate(when.slice(0, 10))}` : "Locked"}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
