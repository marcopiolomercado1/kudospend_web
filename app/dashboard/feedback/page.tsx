import { FeedbackForm } from "@/components/feedback/feedback-form"

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>
}) {
  const sp = await searchParams
  const from = Array.isArray(sp.from) ? sp.from[0] : sp.from

  const page =
    from && from.startsWith("/") && !from.startsWith("//")
      ? from.slice(0, 300)
      : ""

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Send feedback</h1>
        <p className="text-sm text-muted-foreground">
          Found a bug or have an idea? Tell us what you think.
        </p>
      </div>

      <section className="mx-auto w-full max-w-xl rounded-xl border bg-card p-5">
        <FeedbackForm page={page} />
      </section>
    </div>
  )
}
