import { getCurrency } from "@/lib/data/currency"
import { manilaToday } from "@/lib/format"
import { resolvePeriod } from "@/lib/period"
import { createClient } from "@/lib/supabase/server"

const PAGE = 1000
const HEADER = ["Date", "Type", "Category", "Subcategory", "Goal", "Note"]

type Row = {
  type: string
  amount: number
  date: string
  note: string | null
  category_id: string | null
  goals: { name: string } | null
}

// quote a field if it contains a comma, quote, or line break
const esc = (v: string) =>
  /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v

// free text: spreadsheets treat a leading = + - @ as a formula, so defuse it
const text = (v: string) => esc(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v)

export async function GET(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return new Response("Unauthorized", { status: 401 })

  const currency = await getCurrency()

  const sp = new URL(request.url).searchParams
  const period = resolvePeriod(
    { month: sp.get("month") ?? undefined, year: sp.get("year") ?? undefined },
    manilaToday()
  )

  const { data: cats } = await supabase
    .from("categories")
    .select("id, name, parent_id")

  const byId = new Map((cats ?? []).map((c) => [c.id, c]))

  const categoryCols = (id: string | null): [string, string] => {
    const c = id ? byId.get(id) : undefined
    if (!c) return ["Uncategorized", ""]
    const parent = c.parent_id ? byId.get(c.parent_id) : undefined
    return parent ? [parent.name, c.name] : [c.name, ""]
  }

  // fetch in pages, since the API caps how many rows one request returns
  const rows: Row[] = []

  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("transactions")
      .select("type, amount, date, note, category_id, goals(name)")
      .gte("date", period.start)
      .lt("date", period.end)
      .order("date", { ascending: true })
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1)

    if (error) {
      console.error("export:", error.message, error.code)
      return new Response("Could not export", { status: 500 })
    }

    const page = (data ?? []) as unknown as Row[]
    rows.push(...page)

    if (page.length < PAGE) break
  }

  const lines = [[...HEADER, `Amount (${currency})`].join(",")]

  for (const t of rows) {
    const withdrawal = t.type === "savings" && Number(t.amount) < 0

    const [category, subcategory]: [string, string] =
      t.type === "savings" ? ["", ""] : categoryCols(t.category_id)

    lines.push(
      [
        t.date,
        withdrawal ? "withdrawal" : t.type,
        text(category),
        text(subcategory),
        text(t.goals?.name ?? ""),
        text(t.note ?? ""),
        Math.abs(Number(t.amount)).toFixed(2),
      ].join(",")
    )
  }

  const name =
    period.kind === "month"
      ? period.start.slice(0, 7)
      : period.start.slice(0, 4)

  return new Response("\uFEFF" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="kudospend-${name}.csv"`,
      "Cache-Control": "no-store",
    },
  })
}
