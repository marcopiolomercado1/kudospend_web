export const peso = (n: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(
    n
  )

export const manilaToday = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }) // YYYY-MM-DD

export const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
  })

export function monthInfo(today: string) {
  const [y, m, d] = today.split("-").map(Number)
  const iso = (yy: number, mm: number, dd = 1) =>
    `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`

  const py = m === 1 ? y - 1 : y
  const pm = m === 1 ? 12 : m - 1
  const ny = m === 12 ? y + 1 : y
  const nm = m === 12 ? 1 : m + 1
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const daysInPrev = new Date(Date.UTC(py, pm, 0)).getUTCDate()

  return {
    monthStart: iso(y, m),
    prevStart: iso(py, pm),
    nextStart: iso(ny, nm),
    // same day last month, so the comparison is fair mid-month
    prevCutoff: iso(py, pm, Math.min(d, daysInPrev)),
    daysLeft: daysInMonth - d,
    label: new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-PH", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  }
}

export const daysUntil = (iso: string, today = manilaToday()) =>
  Math.round(
    (Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 864e5
  )

export const pesoClean = (n: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n)
