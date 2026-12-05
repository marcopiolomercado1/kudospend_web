"use client"

import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"

export function DeleteTransactionButton({ message }: { message: string }) {
  return (
    <Button
      type="submit"
      variant="ghost"
      size="icon"
      aria-label="Delete transaction"
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault()
      }}
    >
      <Trash2 className="size-4" />
    </Button>
  )
}
