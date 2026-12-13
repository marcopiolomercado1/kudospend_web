"use client"

import { useActionState } from "react"
import Link from "next/link"
import { Loader2 } from "lucide-react"

import {
  CategoryOptions,
  type CategoryOption,
} from "@/components/category-options"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createBill, updateBill, type BillState } from "@/lib/actions/bills"
import { FREQUENCY_LABEL, type Frequency } from "@/lib/bills"
import { useMoney } from "@/components/currency-provider"

const fieldClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export type EditingBill = {
  id: string
  name: string
  amount: number
  category_id: string | null
  frequency: Frequency
  next_due: string
}

export function BillForm({
  categories,
  today,
  editing,
}: {
  categories: CategoryOption[]
  today: string
  editing?: EditingBill
}) {
  const { symbol } = useMoney()

  const [state, formAction, pending] = useActionState<BillState, FormData>(
    editing ? updateBill : createBill,
    undefined
  )

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {editing && <input type="hidden" name="id" value={editing.id} />}

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          name="name"
          placeholder="e.g. Netflix"
          maxLength={60}
          defaultValue={editing?.name}
          required
        />
      </div>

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
          defaultValue={editing?.amount}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="category_id">Category</Label>
        <select
          id="category_id"
          name="category_id"
          className={fieldClass}
          defaultValue={editing?.category_id ?? ""}
        >
          <option value="">Uncategorized</option>
          <CategoryOptions categories={categories} />
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="frequency">Repeats</Label>
        <select
          id="frequency"
          name="frequency"
          className={fieldClass}
          defaultValue={editing?.frequency ?? "monthly"}
        >
          {(Object.keys(FREQUENCY_LABEL) as Frequency[]).map((f) => (
            <option key={f} value={f}>
              {FREQUENCY_LABEL[f]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="next_due">
          {editing ? "Next due date" : "First due date"}
        </Label>
        <Input
          id="next_due"
          name="next_due"
          type="date"
          defaultValue={editing?.next_due ?? today}
          required
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      {!editing && state?.success && (
        <p className="text-sm text-muted-foreground">Bill added.</p>
      )}

      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {editing ? "Save changes" : "Add bill"}
        </Button>
        {editing && (
          <Link
            href="/dashboard/bills"
            className={buttonVariants({ variant: "outline" })}
          >
            Cancel
          </Link>
        )}
      </div>
    </form>
  )
}
