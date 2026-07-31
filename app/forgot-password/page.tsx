import { AuthForm } from '@/components/auth-form'
import { AuthSetupNotice } from '@/components/auth-setup-notice'
import { getAuthSetupIssues, isAuthConfigured } from '@/lib/env'

export default function ForgotPasswordPage() {
  if (!isAuthConfigured()) {
    return <AuthSetupNotice issues={getAuthSetupIssues()} />
  }

  return <AuthForm mode="forgot-password" />
}
