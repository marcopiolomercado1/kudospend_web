"use client"

import { useActionState, useRef, useState } from "react"
import Link from "next/link"
import { CircleCheck, Loader2 } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { sendFeedback, type FeedbackState } from "@/lib/actions/feedback"

const MAX = 2000
const TYPES = [
  { value: "bug", label: "Bug" },
  { value: "idea", label: "Idea" },
  { value: "other", label: "Other" },
] as const

function Inner({ page, onAgain }: { page: string; onAgain: () => void }) {
  const [state, formAction, pending] = useActionState<FeedbackState, FormData>(
    sendFeedback,
    undefined
  )
  const [length, setLength] = useState(0)
  const screenRef = useRef<HTMLInputElement>(null)

  if (state?.success) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <CircleCheck className="size-10 text-emerald-500" />
        <p className="font-heading font-medium">Thanks, got it!</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          Your feedback was sent. It really helps shape what gets built next.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onAgain}>
            Send another
          </Button>
          <Link href="/dashboard" className={buttonVariants()}>
            Back to dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="screen" ref={screenRef} />

      <div className="flex flex-col gap-2">
        <Label>What kind of feedback?</Label>
        <div role="radiogroup" className="grid grid-cols-3 gap-2">
          {TYPES.map((t, i) => (
            <label key={t.value}>
              <input
                type="radio"
                name="type"
                value={t.value}
                defaultChecked={i === 0}
                className="peer sr-only"
              />
              <span className="block cursor-pointer rounded-md border py-2 text-center text-sm peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring/50">
                {t.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="message">Your message</Label>
        <textarea
          id="message"
          name="message"
          rows={6}
          maxLength={MAX}
          required
          placeholder="What happened, or what would you like to see? For a bug, tell us what you did and what you expected."
          onChange={(e) => setLength(e.target.value.length)}
          className="min-h-32 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
        <p className="text-right text-xs text-muted-foreground tabular-nums">
          {length}/{MAX}
        </p>
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="contact_ok" className="mt-0.5 size-4" />
        <span>
          It&apos;s OK to email me about this
          <span className="block text-xs text-muted-foreground">
            Uses your account email.
          </span>
        </span>
      </label>

      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button
        type="submit"
        disabled={pending}
        onClick={() => {
          // screen size helps with layout bugs; read it right before the form is sent
          if (screenRef.current) {
            screenRef.current.value = `${window.innerWidth}x${window.innerHeight}`
          }
        }}
      >
        {pending && <Loader2 className="animate-spin" />}
        Send feedback
      </Button>

      <p className="text-xs text-muted-foreground">
        We also record the page you were on and your browser and device, to help
        us reproduce problems.
      </p>
    </form>
  )
}

export function FeedbackForm({ page }: { page: string }) {
  const [round, setRound] = useState(0)
  return (
    <Inner key={round} page={page} onAgain={() => setRound((n) => n + 1)} />
  )
}
