import { auth } from '@/lib/auth'
import { AuthSetupNotice } from '@/components/auth-setup-notice'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getAuthSetupIssues, isAuthConfigured } from '@/lib/env'

export default async function SignInPage() {
  if (!isAuthConfigured()) {
    return <AuthSetupNotice issues={getAuthSetupIssues()} />
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/')
  // Render the sign-in form; signed-in users are redirected to `/`
  return <AuthForm mode="sign-in" />
}
