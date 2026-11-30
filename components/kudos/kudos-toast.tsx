"use client"

import { useEffect } from "react"
import { Trophy } from "lucide-react"
import { toast } from "sonner"

export function KudosToast({
  settled,
}: {
  settled: { points: number; badge: boolean } | null
}) {
  useEffect(() => {
    if (!settled || (settled.points === 0 && !settled.badge)) return

    toast.success(`+${settled.points} kudos for last month`, {
      id: "month-settled",
      description: settled.badge
        ? "Every budget stayed on track. Budget Boss badge unlocked!"
        : "Thanks for staying under budget in some categories.",
      icon: <Trophy className="size-4 text-primary" />,
    })
  }, [settled])

  return null
}
