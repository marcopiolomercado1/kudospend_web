"use client"

import { useState, useTransition } from "react"
import { Loader2, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  deleteFeedback,
  saveFeedbackNote,
  setFeedbackStatus,
} from "@/lib/actions/admin-feedback"

const STATUS_OPTIONS = [
  { value: "new", label: "New" },
  { value: "seen", label: "Seen" },
  { value: "planned", label: "Planned" },
  { value: "done", label: "Done" },
  { value: "wont", label: "Won't do" },
]

export function FeedbackControls({
  id,
  status,
  note,
}: {
  id: string
  status: string
  note: string
}) {
  const [pending, startTransition] = useTransition()
  const [draft, setDraft] = useState(note)

  function changeStatus(next: string) {
    startTransition(async () => {
      const res = await setFeedbackStatus(id, next)
      if (res?.error) toast.error(res.error)
      else toast.success("Status updated")
    })
  }

  function saveNote() {
    startTransition(async () => {
      const res = await saveFeedbackNote(id, draft)
      if (res?.error) toast.error(res.error)
      else toast.success("Note saved")
    })
  }

  function remove() {
    if (!window.confirm("Delete this feedback permanently?")) return
    startTransition(async () => {
      const res = await deleteFeedback(id)
      if (res?.error) toast.error(res.error)
    })
  }

  return (
    <div className="flex flex-col gap-3 border-t pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={`status-${id}`}
          className="text-xs text-muted-foreground"
        >
          Status
        </label>
        <select
          id={`status-${id}`}
          defaultValue={status}
          disabled={pending}
          onChange={(e) => changeStatus(e.target.value)}
          className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <Button
          variant="ghost"
          size="sm"
          className="ml-auto text-destructive"
          onClick={remove}
          disabled={pending}
        >
          <Trash2 className="size-4" />
          Delete
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={`note-${id}`} className="text-xs text-muted-foreground">
          Private note (only you can see this)
        </label>
        <textarea
          id={`note-${id}`}
          rows={3}
          maxLength={2000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
        <Button
          size="sm"
          variant="outline"
          className="self-start"
          onClick={saveNote}
          disabled={pending || draft.trim() === note.trim()}
        >
          {pending && <Loader2 className="animate-spin" />}
          Save note
        </Button>
      </div>
    </div>
  )
}
