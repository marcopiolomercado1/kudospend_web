"use client"

import { useActionState, useEffect } from "react"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { deleteTransaction, type DeleteState } from "@/lib/actions/transactions"

export function DeleteTransactionForm({
  id,
  message,
}: {
  id: string
  message: string
}) {
  const [state, formAction, pending] = useActionState<DeleteState, FormData>(
    deleteTransaction,
    undefined
  )

  useEffect(() => {
    if (state?.error) toast.error(state.error)
  }, [state])

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        aria-label="Delete transaction"
        disabled={pending}
        onClick={(e) => {
          if (!window.confirm(message)) e.preventDefault()
        }}
      >
        <Trash2 className="size-4" />
      </Button>
    </form>
  )
}
