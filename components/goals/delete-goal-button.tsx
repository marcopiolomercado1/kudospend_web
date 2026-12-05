"use client"

import { Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"

export function DeleteGoalButton() {
  return (
    <Button
      type="submit"
      variant="ghost"
      size="icon"
      aria-label="Delete goal"
      onClick={(e) => {
        if (
          !window.confirm(
            "Delete this goal? Your past savings entries stay in your history."
          )
        )
          e.preventDefault()
      }}
    >
      <Trash2 className="size-4" />
    </Button>
  )
}
