import Link from 'next/link'

import { getAuthPreviews } from '@/lib/auth-preview-store'

export const dynamic = 'force-dynamic'

export default function AuthPreviewPage() {
  if (process.env.NODE_ENV === 'production') {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="text-2xl font-semibold text-slate-950">Not available</h1>
        <p className="mt-3 text-slate-600">
          Email previews are only available outside production.
        </p>
      </main>
    )
  }

  const previews = getAuthPreviews()

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-sky-700">
            Development only
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-slate-950">
            Authentication email previews
          </h1>
          <p className="mt-3 text-slate-600">
            Use these locally when a real email provider is not configured.
          </p>
        </div>
        <Link href="/sign-in" className="text-sm font-medium text-slate-900 underline">
          Back to sign in
        </Link>
      </div>

      <div className="mt-8 space-y-4">
        {previews.length ? (
          previews.map((preview) => (
            <article
              key={preview.id}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-950">
                    {preview.subject}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{preview.to}</p>
                </div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  {preview.type}
                </p>
              </div>
              <p className="mt-3 text-sm text-slate-500">{preview.createdAt}</p>
              <a
                href={preview.url}
                className="mt-4 inline-flex rounded-full bg-slate-950 px-5 py-2.5 text-sm font-medium text-white"
              >
                Open secure link
              </a>
            </article>
          ))
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-slate-600">
            No previews yet. Trigger sign-up verification or password reset first.
          </div>
        )}
      </div>
    </main>
  )
}
