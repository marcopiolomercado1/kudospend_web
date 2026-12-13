"use client"

import { useActionState } from "react"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createGoal, type GoalState } from "@/lib/actions/goals"
import { useMoney } from "@/components/currency-provider"

export function GoalForm({ today }: { today: string }) {
  const { symbol } = useMoney()

  const [state, formAction, pending] = useActionState<GoalState, FormData>(
    createGoal,
    undefined
  )

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Goal name</Label>
        <Input id="name" name="name" placeholder="e.g. Trip fund" required />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="target_amount">Target amount ({symbol})</Label>
        <Input
          id="target_amount"
          name="target_amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="deadline">Deadline (optional)</Label>
        <Input id="deadline" name="deadline" type="date" min={today} />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="text-sm text-muted-foreground">Goal created.</p>
      )}

      <Button type="submit" disabled={pending}>
        {pending && <Loader2 className="animate-spin" />}
        Create goal
      </Button>
    </form>
  )
}
