"use client"

import { useActionState, useEffect, useState } from "react"
import Link from "next/link"
import { Loader2, Star, Trophy } from "lucide-react"
import { toast } from "sonner"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  addTransaction,
  updateTransaction,
  type TxState,
} from "@/lib/actions/transactions"
import { CategoryOptions } from "@/components/category-options"
import { useMoney } from "@/components/currency-provider"

const fieldClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

type TxType = "expense" | "income" | "savings"
type Direction = "deposit" | "withdraw"
type Category = {
  id: string
  name: string
  type: "expense" | "income"
  parent_id: string | null
}
type Goal = { id: string; name: string; saved: number; target: number }

export type EditingTransaction = {
  id: string
  type: TxType
  amount: number // negative for withdrawals
  date: string
  note: string | null
  category_id: string | null
  goal_id: string | null
}

const TYPES: TxType[] = ["expense", "income", "savings"]
const PLACEHOLDER: Record<TxType, string> = {
  expense: "e.g. Lunch at the canteen",
  income: "e.g. November salary",
  savings: "e.g. Weekly deposit",
}

export function TransactionForm({
  categories,
  goals,
  today,
  editing,
  listHref,
}: {
  categories: Category[]
  goals: Goal[]
  today: string
  editing?: EditingTransaction
  listHref?: string // where Cancel and a finished edit return to
}) {
  const { symbol } = useMoney()
  const [state, formAction, pending] = useActionState<TxState, FormData>(
    editing ? updateTransaction : addTransaction,
    undefined
  )
  const [type, setType] = useState<TxType>(editing?.type ?? "expense")
  const [direction, setDirection] = useState<Direction>(
    editing && editing.amount < 0 ? "withdraw" : "deposit"
  )

  const options = categories.filter((c) => c.type === type)

  // deposits go to goals that still have room, withdrawals come from goals that hold money
  const goalOptions = goals.filter((g) =>
    g.id === editing?.goal_id
      ? true
      : direction === "withdraw"
        ? g.saved > 0
        : g.saved < g.target
  )
  const noGoals = type === "savings" && goalOptions.length === 0
  const categoryDefault =
    editing && editing.type === type ? (editing.category_id ?? "") : ""
  const goalDefault =
    editing?.goal_id && goalOptions.some((g) => g.id === editing.goal_id)
      ? editing.goal_id
      : (goalOptions[0]?.id ?? "")

  useEffect(() => {
    const k = state?.kudos
    if (!k) return

    if (k.points > 0) {
      toast.success(`+${k.points} kudos`, {
        description:
          k.streak > 1
            ? `${k.streak}-day streak. Keep it going!`
            : "Streak started. Log again tomorrow!",
        icon: <Star className="size-4 fill-primary text-primary" />,
      })
    }
    k.badges.forEach((name) =>
      toast(`Badge unlocked: ${name}`, {
        icon: <Trophy className="size-4 text-primary" />,
      })
    )
  }, [state])

  const submitLabel = editing
    ? "Save changes"
    : type === "savings" && direction === "withdraw"
      ? "Withdraw from goal"
      : `Add ${type}`

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {editing && (
        <>
          <input type="hidden" name="id" value={editing.id} />
          <input type="hidden" name="return_to" value={listHref ?? ""} />
        </>
      )}

      <div className="grid grid-cols-3 gap-2">
        {TYPES.map((t) => (
          <label key={t}>
            <input
              type="radio"
              name="type"
              value={t}
              checked={type === t}
              onChange={() => setType(t)}
              className="peer sr-only"
            />
            <span className="block cursor-pointer rounded-md border py-2 text-center text-sm capitalize peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring/50">
              {t}
            </span>
          </label>
        ))}
      </div>

      {type === "savings" && (
        <div
          role="radiogroup"
          aria-label="Savings action"
          className="grid grid-cols-2 gap-2"
        >
          {(["deposit", "withdraw"] as const).map((d) => (
            <label key={d}>
              <input
                type="radio"
                name="direction"
                value={d}
                checked={direction === d}
                onChange={() => setDirection(d)}
                className="peer sr-only"
              />
              <span className="block cursor-pointer rounded-md border py-1.5 text-center text-sm capitalize peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring/50">
                {d}
              </span>
            </label>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="amount">Amount ({symbol})</Label>
        <Input
          id="amount"
          name="amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          defaultValue={editing ? Math.abs(editing.amount) : undefined}
          required
        />
      </div>

      {type === "savings" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="goal_id">Goal</Label>
          {goalOptions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {direction === "withdraw" ? (
                "No goal has savings to withdraw yet."
              ) : (
                <>
                  No open goals yet.{" "}
                  <Link
                    href="/dashboard/goals"
                    className="text-foreground underline underline-offset-4"
                  >
                    Create one
                  </Link>
                </>
              )}
            </p>
          ) : (
            <select
              key={direction}
              id="goal_id"
              name="goal_id"
              className={fieldClass}
              defaultValue={goalDefault}
              required
            >
              {goalOptions.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Label htmlFor="category_id">Category</Label>
          {/* key resets the selection when the type changes */}
          <select
            key={type}
            id="category_id"
            name="category_id"
            className={fieldClass}
            defaultValue={categoryDefault}
          >
            <option value="">Uncategorized</option>
            <CategoryOptions categories={options} />
          </select>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          name="date"
          type="date"
          defaultValue={editing?.date ?? today}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="note">Note (optional)</Label>
        <Input
          id="note"
          name="note"
          placeholder={PLACEHOLDER[type]}
          defaultValue={editing?.note ?? ""}
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {!editing && state?.success && (
        <p className="text-sm text-muted-foreground">Saved. Nice work!</p>
      )}

      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={pending || noGoals}>
          {pending && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
        {editing && (
          <Link
            href={listHref ?? "/dashboard/transactions"}
            className={buttonVariants({ variant: "outline" })}
          >
            Cancel
          </Link>
        )}
      </div>
    </form>
  )
}
