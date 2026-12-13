import Link from "next/link"
import { MessageSquare } from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { FeedbackControls } from "@/components/feedback/feedback-controls"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/server"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 25

const STATUSES: Record<string, string> = {
  new: "New",
  seen: "Seen",
  planned: "Planned",
  done: "Done",
  wont: "Won't do",
}
const TYPES: Record<string, string> = {
  bug: "Bug",
  idea: "Idea",
  other: "Other",
}

const STATUS_TONE: Record<string, string> = {
  new: "bg-primary/15 text-primary",
  seen: "bg-muted text-muted-foreground",
  planned: "bg-amber-500/15 text-amber-500",
  done: "bg-emerald-500/15 text-emerald-500",
  wont: "bg-muted text-muted-foreground",
}

type SearchParams = {
  status?: string | string[]
  type?: string | string[]
  q?: string | string[]
  page?: string | string[]
}

const one = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v) ?? ""
const pick = (v: string, allowed: Record<string, string>) =>
  Object.prototype.hasOwnProperty.call(allowed, v) ? v : ""

const field =
  "h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams
  const status = pick(one(sp.status), STATUSES)
  const type = pick(one(sp.type), TYPES)
  const q = one(sp.q).trim().slice(0, 100)
  const pageNum = Math.max(1, parseInt(one(sp.page), 10) || 1)
  const from = (pageNum - 1) * PAGE_SIZE

  const supabase = await createClient()

  let query = supabase
    .from("feedback")
    .select(
      "id, type, message, status, admin_note, contact_ok, contact_email, page, user_agent, screen, created_at",
      { count: "exact" }
    )
  if (status) query = query.eq("status", status)
  if (type) query = query.eq("type", type)
  if (q) query = query.ilike("message", `%${q}%`)

  const [{ data, count, error }, { count: newCount }] = await Promise.all([
    query
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1),
    supabase
      .from("feedback")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ])
  if (error) console.error("admin feedback:", error.message, error.code)

  const items = data ?? []
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))
  const filtered = !!(status || type || q)

  const href = (p: number) => {
    const params = new URLSearchParams()
    if (status) params.set("status", status)
    if (type) params.set("type", type)
    if (q) params.set("q", q)
    if (p > 1) params.set("page", String(p))
    const s = params.toString()
    return `/admin/feedback${s ? `?${s}` : ""}`
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-heading text-2xl font-semibold">Feedback</h1>
        <p className="text-sm text-muted-foreground">
          {newCount ?? 0} new · {count ?? 0} {filtered ? "matching" : "total"}
        </p>
      </div>

      <form
        action="/admin/feedback"
        className="flex flex-wrap items-center gap-2"
      >
        <select
          name="status"
          defaultValue={status}
          className={field}
          aria-label="Status"
        >
          <option value="">All statuses</option>
          {Object.entries(STATUSES).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select
          name="type"
          defaultValue={type}
          className={field}
          aria-label="Type"
        >
          <option value="">All types</option>
          {Object.entries(TYPES).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <Input
          name="q"
          defaultValue={q}
          placeholder="Search messages"
          aria-label="Search messages"
          className="w-56"
        />
        <Button type="submit" size="sm">
          Filter
        </Button>
        {filtered && (
          <Link
            href="/admin/feedback"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Clear
          </Link>
        )}
      </form>

      {items.length === 0 ? (
        <section className="rounded-xl border bg-card">
          <EmptyState
            icon={MessageSquare}
            title={
              filtered ? "Nothing matches these filters" : "No feedback yet"
            }
            description={
              filtered ? undefined : "New submissions will show up here."
            }
          />
        </section>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((f) => {
            const when = new Date(f.created_at).toLocaleString("en-PH", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Asia/Manila",
            })
            const device = /Mobi|Android|iPhone|iPad/i.test(f.user_agent ?? "")
              ? "Mobile"
              : "Desktop"
            const firstLine = String(f.message).split("\n")[0]

            return (
              <li key={f.id}>
                <details className="group rounded-xl border bg-card open:shadow-sm">
                  <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                    <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 text-xs">
                      {TYPES[f.type] ?? f.type}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-2 py-0.5 text-xs",
                        STATUS_TONE[f.status] ?? "bg-muted"
                      )}
                    >
                      {STATUSES[f.status] ?? f.status}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {firstLine}
                    </span>
                    <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
                      {when}
                    </span>
                  </summary>

                  <div className="flex flex-col gap-4 border-t p-4">
                    <p className="text-sm whitespace-pre-wrap">{f.message}</p>

                    <dl className="grid gap-x-6 gap-y-1 text-xs text-muted-foreground sm:grid-cols-2">
                      <div>
                        <dt className="inline">Sent: </dt>
                        <dd className="inline">{when}</dd>
                      </div>
                      <div>
                        <dt className="inline">Page: </dt>
                        <dd className="inline">{f.page ?? "unknown"}</dd>
                      </div>
                      <div>
                        <dt className="inline">Device: </dt>
                        <dd className="inline">
                          {device}
                          {f.screen ? ` · ${f.screen}` : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline">Contact: </dt>
                        <dd className="inline">
                          {f.contact_ok && f.contact_email ? (
                            <a
                              className="underline"
                              href={`mailto:${f.contact_email}`}
                            >
                              {f.contact_email}
                            </a>
                          ) : (
                            "not shared"
                          )}
                        </dd>
                      </div>
                      {f.user_agent && (
                        <div className="sm:col-span-2">
                          <dt className="inline">Browser: </dt>
                          <dd className="inline break-all">{f.user_agent}</dd>
                        </div>
                      )}
                    </dl>

                    <FeedbackControls
                      id={f.id}
                      status={f.status}
                      note={f.admin_note ?? ""}
                    />
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      )}

      {totalPages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between">
          {pageNum > 1 ? (
            <Link
              href={href(pageNum - 1)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <p className="text-sm text-muted-foreground">
            Page {pageNum} of {totalPages}
          </p>
          {pageNum < totalPages ? (
            <Link
              href={href(pageNum + 1)}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  )
}
