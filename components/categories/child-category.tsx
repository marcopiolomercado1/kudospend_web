"use client"

import { useState, useTransition } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { deleteCategory, renameCategory } from "@/lib/actions/categories"

export function ChildCategory({ id, name }: { id: string; name: string }) {
  const [editing, setEditing] = useState(false)
  const [pending, startTransition] = useTransition()

  function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)

    startTransition(async () => {
      const res = await renameCategory(data)
      if (res?.error) toast.error(res.error)
      else setEditing(false)
    })
  }

  function onDelete() {
    if (
      !window.confirm(
        `Delete "${name}"? Its transactions move to the parent category.`
      )
    )
      return

    startTransition(async () => {
      const res = await deleteCategory(id)
      if (res?.error) toast.error(res.error)
    })
  }

  if (editing) {
    return (
      <li>
        <form onSubmit={onSave} className="flex items-center gap-2">
          <input type="hidden" name="id" value={id} />
          <Input
            name="name"
            defaultValue={name}
            maxLength={40}
            aria-label="Subcategory name"
            className="max-w-56"
            autoFocus
            required
          />
          <Button type="submit" size="sm" disabled={pending}>
            Save
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setEditing(false)}
          >
            Cancel
          </Button>
        </form>
      </li>
    )
  }

  return (
    <li className="flex items-center justify-between gap-2 rounded-md px-2 py-1 hover:bg-muted/50">
      <span className="truncate text-sm">{name}</span>
      <span className="flex shrink-0 items-center">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Rename ${name}`}
          disabled={pending}
          onClick={() => setEditing(true)}
        >
          <Pencil className="size-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Delete ${name}`}
          disabled={pending}
          onClick={onDelete}
        >
          <Trash2 className="size-4" />
        </Button>
      </span>
    </li>
  )
}
