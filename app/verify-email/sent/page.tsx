import Link from 'next/link'

export default async function VerifyEmailSentPage({
  searchParams,
}: {
  searchParams?: Promise<{ email?: string }>
}) {
  const params = await searchParams

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#fffdf7_0%,_#eef6ff_48%,_#f5fbf7_100%)] px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-white/75 bg-white/90 p-8 shadow-[0_24px_70px_rgba(148,163,184,0.2)]">
        <p className="text-xs uppercase tracking-[0.3em] text-sky-700">Verification sent</p>
        <h1 className="mt-3 text-4xl font-semibold text-slate-950">
          Check your email
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          We sent a verification link to{' '}
          <span className="font-medium text-slate-950">{params?.email || 'your email address'}</span>.
          Open that link before signing in.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/sign-in"
            className="inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white"
          >
            Go to sign in
          </Link>
          {process.env.NODE_ENV !== 'production' ? (
            <Link
              href="/dev/auth-previews"
              className="inline-flex rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-900"
            >
              Open dev email previews
            </Link>
          ) : null}
        </div>
      </div>
    </main>
  )
}
