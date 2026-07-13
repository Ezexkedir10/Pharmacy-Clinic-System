Auth debugging notes

- Updated `lib/auth.ts` to include more localhost/127.0.0.1 trustedOrigins.
- Added development debug logs for Better Auth env vars.
- Improved error handling in `components/auth-form.tsx` to log full errors.
- Added database debug flag in `lib/db/index.ts` to indicate presence of `DATABASE_URL`.

Testing steps:
1. Ensure env vars are set: `DATABASE_URL`, `V0_RUNTIME_URL` (if used).
2. Run `pnpm dev` and reproduce the sign-up flow.
3. Check terminal output and browser console for `[v0]` logs.

Recent commits:
- Created many small, focused development commits to aid debugging and traceability.
- Pushed branch `fix/auth-debug-commits` with these commits.
