import { auth } from '@/lib/auth'
import { AuthSetupNotice } from '@/components/auth-setup-notice'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/auth-form'
import { getAuthSetupIssues, isAuthConfigured } from '@/lib/env'

export default async function SignUpPage() {
  if (!isAuthConfigured()) {
    return <AuthSetupNotice issues={getAuthSetupIssues()} />
  }

  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/')
  // Render the sign-up form; auth.getSession prevents signed-in users
  return <AuthForm mode="sign-up" />
}
