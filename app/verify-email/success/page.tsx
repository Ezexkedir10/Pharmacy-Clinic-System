import Link from 'next/link'

export default function VerifyEmailSuccessPage() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#fffdf7_0%,_#eef6ff_48%,_#f5fbf7_100%)] px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-white/75 bg-white/90 p-8 shadow-[0_24px_70px_rgba(148,163,184,0.2)]">
        <p className="text-xs uppercase tracking-[0.3em] text-sky-700">Email verified</p>
        <h1 className="mt-3 text-4xl font-semibold text-slate-950">
          Your account is ready
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          Your email address has been verified successfully. You can sign in to the clinic workspace now.
        </p>
        <div className="mt-8">
          <Link
            href="/sign-in"
            className="inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white"
          >
            Continue to sign in
          </Link>
        </div>
      </div>
    </main>
  )
}
