"use client"

import { useActionState, useEffect, useRef } from "react"
import { Loader2, Star, Trophy } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { withdrawFromGoal, type WithdrawState } from "@/lib/actions/goals"
import {
  CategoryOptions,
  type CategoryOption,
} from "@/components/category-options"
import { useMoney } from "@/components/currency-provider"

const fieldClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export async function WithdrawForm({
  goalId,
  saved,
  categories,
}: {
  goalId: string
  saved: number
  categories: CategoryOption[]
}) {
  const { money } = await useMoney()
  const [state, formAction, pending] = useActionState<WithdrawState, FormData>(
    withdrawFromGoal,
    undefined
  )
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (!state || state.error) return

    const amount = money(state.withdrawn ?? 0)
    if (state.spent) {
      toast.success(`Withdrew ${amount} and logged it as spending`)
    } else {
      toast.success(`Withdrew ${amount}`, {
        description: "It's back in your available balance.",
      })
    }
    if ((state.points ?? 0) > 0) {
      toast.success(`+${state.points} kudos`, {
        icon: <Star className="size-4 fill-primary text-primary" />,
      })
    }
    state.badges?.forEach((name) =>
      toast(`Badge unlocked: ${name}`, {
        icon: <Trophy className="size-4 text-primary" />,
      })
    )

    detailsRef.current?.removeAttribute("open")
  }, [state, money])

  return (
    <details ref={detailsRef} className="group rounded-lg border text-sm">
      <summary className="cursor-pointer px-3 py-2 text-muted-foreground select-none hover:text-foreground">
        Withdraw
      </summary>

      <form action={formAction} className="flex flex-col gap-3 border-t p-3">
        <input type="hidden" name="goal_id" value={goalId} />

        <div className="flex items-center gap-2">
          <Input
            name="amount"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            max={saved}
            placeholder="Amount"
            aria-label="Amount to withdraw"
            className="w-32"
            required
          />
          <span className="text-xs text-muted-foreground">
            of {money(saved)} saved
          </span>
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" name="spent" className="size-4" />I spent this
        </label>

        <div className="hidden flex-col gap-1.5 group-has-[input:checked]:flex">
          <label
            htmlFor={`cat-${goalId}`}
            className="text-xs text-muted-foreground"
          >
            Log it as an expense in
          </label>
          <select
            id={`cat-${goalId}`}
            name="category_id"
            className={fieldClass}
            defaultValue=""
          >
            <option value="">Uncategorized</option>
            <CategoryOptions categories={categories} />
          </select>
        </div>

        {state?.error && (
          <p role="alert" className="text-xs text-destructive">
            {state.error}
          </p>
        )}

        <Button
          type="submit"
          size="sm"
          variant="outline"
          disabled={pending}
          className="self-start"
        >
          {pending && <Loader2 className="animate-spin" />}
          Withdraw
        </Button>
      </form>
    </details>
  )
}
