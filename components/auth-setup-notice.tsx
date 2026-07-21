import { AlertTriangle, Database, KeyRound } from 'lucide-react'

type AuthSetupNoticeProps = {
  issues: string[]
}

export function AuthSetupNotice({ issues }: AuthSetupNoticeProps) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.22),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.16),_transparent_30%),linear-gradient(180deg,_#fffdf7_0%,_#eef6ff_48%,_#f5fbf7_100%)] px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-white/75 bg-white/90 p-8 shadow-[0_24px_70px_rgba(148,163,184,0.25)] backdrop-blur sm:p-10">
        <div className="inline-flex items-center gap-3 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4" />
          Authentication setup required
        </div>

        <h1 className="mt-6 font-serif text-4xl text-slate-950">
          Sign-in is blocked until auth infrastructure is configured
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600">
          We can finish the code path, but this project uses database-backed
          email and password authentication with Better Auth. That means a real
          Postgres connection and a secret are required before sign-up or sign-in
          can succeed.
        </p>

        <div className="mt-8 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm font-semibold text-slate-900">Missing setup</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {issues.map((issue) => (
              <li key={issue}>- {issue}</li>
            ))}
          </ul>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <Database className="h-5 w-5 text-sky-700" />
              <p className="font-semibold text-slate-900">Database</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Create a Postgres database, then set `DATABASE_URL` in
              `.env.local`.
            </p>
          </div>

          <div className="rounded-[1.5rem] border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <KeyRound className="h-5 w-5 text-sky-700" />
              <p className="font-semibold text-slate-900">Secret</p>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Generate `BETTER_AUTH_SECRET` and store it in `.env.local` so
              sessions and credentials are signed correctly.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-[1.5rem] border border-slate-200 bg-slate-950 p-5 text-slate-100">
          <p className="text-sm font-semibold">Use this `.env.local` template</p>
          <pre className="mt-4 overflow-x-auto text-xs leading-6 text-slate-300">
{`DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
BETTER_AUTH_URL=http://localhost:3000`}
          </pre>
        </div>
      </div>
    </main>
  )
}
