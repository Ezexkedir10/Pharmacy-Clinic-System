import { AuthForm } from '@/components/auth-form'
import { AuthSetupNotice } from '@/components/auth-setup-notice'
import { getAuthSetupIssues, isAuthConfigured } from '@/lib/env'

type ResetPasswordPageProps = {
  searchParams?: Promise<{
    token?: string
    error?: string
  }>
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  if (!isAuthConfigured()) {
    return <AuthSetupNotice issues={getAuthSetupIssues()} />
  }

  const params = await searchParams
  const token = params?.token ?? null
  const error = params?.error ?? null

  return <AuthForm mode="reset-password" resetToken={token} resetError={error} />
}
