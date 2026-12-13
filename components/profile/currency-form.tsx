"use client"

import { useState, useTransition } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { updateCurrency } from "@/lib/actions/profile"
import { CURRENCIES, makeMoney, type CurrencyCode } from "@/lib/currency"

const fieldClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export function CurrencyForm({ current }: { current: CurrencyCode }) {
  const [value, setValue] = useState<CurrencyCode>(current)
  const [pending, startTransition] = useTransition()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (value === current) return

    const ok = window.confirm(
      `Switch from ${current} to ${value}?\n\nYour existing amounts keep the same numbers and are simply shown in ${value}. Nothing is converted.`
    )
    if (!ok) return

    startTransition(async () => {
      const res = await updateCurrency(value)
      if (res?.error) toast.error(res.error)
      else toast.success(`Currency set to ${value}`)
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="currency">Currency</Label>
        <select
          id="currency"
          className={fieldClass}
          value={value}
          onChange={(e) => setValue(e.target.value as CurrencyCode)}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} · {c.name}
            </option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">
          Preview: {makeMoney(value).money(1234.5)}
        </p>
      </div>

      <Button
        type="submit"
        disabled={pending || value === current}
        className="self-start"
      >
        {pending && <Loader2 className="animate-spin" />}
        Save currency
      </Button>
    </form>
  )
}
