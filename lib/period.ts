import { addDays } from "@/lib/bills"

export function comparePeriod(period: Period, today: string) {
  const [y, m] = period.start.split("-").map(Number)
  const day = (yy: number, mm: number, dd: number) =>
    `${yy}-${pad(mm)}-${pad(dd)}`

  if (period.kind === "month") {
    const py = m === 1 ? y - 1 : y
    const pm = m === 1 ? 12 : m - 1
    const start = iso(py, pm)
    const label = new Date(Date.UTC(py, pm - 1, 1)).toLocaleDateString(
      "en-PH",
      {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }
    )

    if (!period.isCurrent)
      return { start, end: period.start, label, partial: false }

    const daysInPrev = new Date(Date.UTC(py, pm, 0)).getUTCDate()
    const d = Math.min(Number(today.slice(8, 10)), daysInPrev)
    return { start, end: addDays(day(py, pm, d), 1), label, partial: true }
  }

  const start = iso(y - 1, 1)
  const label = String(y - 1)
  if (!period.isCurrent)
    return { start, end: period.start, label, partial: false }

  const mm = Number(today.slice(5, 7))
  let dd = Number(today.slice(8, 10))
  if (mm === 2 && dd === 29) dd = 28
  return { start, end: addDays(day(y - 1, mm, dd), 1), label, partial: true }
}

export type Period = {
  kind: "month" | "year"
  start: string // inclusive, YYYY-MM-DD
  end: string // exclusive, YYYY-MM-DD
  label: string
  isCurrent: boolean
  query: string // this period, e.g. "?month=2026-11"
  prevQuery: string
  nextQuery: string | null // null when already at the current period
  currentQuery: string // jump back to "now" in the same kind
  toggle: { month: string; year: string } // where the Month / Year toggle goes
}

const pad = (n: number) => String(n).padStart(2, "0")
const iso = (y: number, m: number) => `${y}-${pad(m)}-01`
const ym = (y: number, m: number) => `${y}-${pad(m)}`

function shiftMonth(y: number, m: number, delta: number) {
  const idx = y * 12 + (m - 1) + delta
  return { y: Math.floor(idx / 12), m: (idx % 12) + 1 }
}

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v)

export function resolvePeriod(
  sp: { month?: string | string[]; year?: string | string[] },
  today: string
): Period {
  const [cy, cm] = today.split("-").map(Number)
  const yearParam = first(sp.year)
  const monthParam = first(sp.month)

  if (yearParam && /^\d{4}$/.test(yearParam)) {
    const y = Math.min(Math.max(Number(yearParam), 2000), cy)
    return {
      kind: "year",
      start: iso(y, 1),
      end: iso(y + 1, 1),
      label: String(y),
      isCurrent: y === cy,
      query: `?year=${y}`,
      prevQuery: `?year=${y - 1}`,
      nextQuery: y < cy ? `?year=${y + 1}` : null,
      currentQuery: `?year=${cy}`,
      toggle: {
        year: `?year=${y}`,
        month: `?month=${y === cy ? ym(cy, cm) : ym(y, 12)}`,
      },
    }
  }

  let y = cy
  let m = cm
  const match = monthParam?.match(/^(\d{4})-(0[1-9]|1[0-2])$/)
  if (match) {
    const ry = Number(match[1])
    const rm = Number(match[2])
    if (ry >= 2000 && (ry < cy || (ry === cy && rm <= cm))) {
      y = ry
      m = rm
    }
  }

  const prev = shiftMonth(y, m, -1)
  const next = shiftMonth(y, m, 1)
  const isCurrent = y === cy && m === cm

  return {
    kind: "month",
    start: iso(y, m),
    end: iso(next.y, next.m),
    label: new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-PH", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
    isCurrent,
    query: `?month=${ym(y, m)}`,
    prevQuery: `?month=${ym(prev.y, prev.m)}`,
    nextQuery: isCurrent ? null : `?month=${ym(next.y, next.m)}`,
    currentQuery: `?month=${ym(cy, cm)}`,
    toggle: { month: `?month=${ym(y, m)}`, year: `?year=${y}` },
  }
}
