"use client"

import { useActionState, useEffect } from "react"
import { Loader2, Trophy, Star } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { addToGoal, type SaveState } from "@/lib/actions/goals"

export function AddToGoalForm({ goalId }: { goalId: string }) {
  const [state, formAction, pending] = useActionState<SaveState, FormData>(
    addToGoal,
    undefined
  )

  useEffect(() => {
    if (!state || state.error) return

    const points = state.points ?? 0
    const badges = state.badges ?? []

    if (state.reached) {
      toast.success("Goal reached!", {
        description: `+${points} kudos`,
        icon: <Trophy className="size-4 text-primary" />,
      })
    } else if (points > 0) {
      toast.success(`+${points} kudos`, {
        icon: <Star className="size-4 fill-primary text-primary" />,
      })
    } else if (badges.length === 0) {
      toast.success("Added to goal")
    }
    badges.forEach((name) =>
      toast(`Badge unlocked: ${name}`, {
        icon: <Trophy className="size-4 text-primary" />,
      })
    )
  }, [state])

  return (
    <div className="flex flex-col gap-1.5">
      <form action={formAction} className="flex items-center gap-2">
        <input type="hidden" name="goal_id" value={goalId} />
        <Input
          name="amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          placeholder="Amount"
          aria-label="Amount to add"
          className="w-32"
          required
        />
        <Button type="submit" size="sm" variant="outline" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Add to goal
        </Button>
      </form>
      {state?.error && (
        <p role="alert" className="text-xs text-destructive">
          {state.error}
        </p>
      )}
    </div>
  )
}
