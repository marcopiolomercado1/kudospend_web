"use client"

import { useRef, useTransition } from "react"
import { Loader2, Plus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { addCategory } from "@/lib/actions/categories"

const placeholders: Record<string, string> = {
  Food: "e.g. Groceries",
  Bills: "e.g. Electricity",
  Education: "e.g. Tuition",
  Entertainment: "e.g. Movies",
  Health: "e.g. Medicine",
  Shopping: "e.g. Clothing",
  Transport: "e.g. Fuel",
  "Vehicle Maintence": "e.g. Car repair",
  Allowance: "e.g. School allowance",
  Freelance: "e.g. Web development",
  Gift: "e.g. Birthday gift",
  Salary: "e.g. Bonus",
  "Other income": "e.g. Refund",
  Other: "e.g. Miscellaneous",
}

export function AddCategoryForm({
  parentId,
  parentName,
}: {
  parentId: string
  parentName: string
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const [pending, startTransition] = useTransition()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const form = e.currentTarget
    const data = new FormData(form)

    startTransition(async () => {
      const res = await addCategory(data)

      if (res?.error) {
        toast.error(res.error)
        return
      }

      form.reset()
      detailsRef.current?.removeAttribute("open")
      toast.success("Subcategory added")
    })
  }

  return (
    <details ref={detailsRef}>
      <summary className="flex cursor-pointer list-none items-center gap-1 text-sm text-muted-foreground select-none hover:text-foreground">
        <Plus className="size-4" />
        Add subcategory
      </summary>

      <form onSubmit={onSubmit} className="mt-2 flex items-center gap-2">
        <input type="hidden" name="parent_id" value={parentId} />

        <Input
          name="name"
          placeholder={placeholders[parentName] ?? "Enter subcategory name"}
          aria-label={`New subcategory under ${parentName}`}
          maxLength={40}
          className="max-w-56"
          required
        />

        <Button type="submit" size="sm" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Add
        </Button>
      </form>
    </details>
  )
}
