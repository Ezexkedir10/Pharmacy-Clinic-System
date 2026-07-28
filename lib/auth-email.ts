import { getAuthPreviews, storeAuthPreview } from '@/lib/auth-preview-store'

type AuthEmailInput = {
  to: string
  subject: string
  text: string
  html?: string
  actionUrl: string
  type: 'verification' | 'password-reset'
}

export async function sendAuthEmail({
  to,
  subject,
  text,
  html,
  actionUrl,
  type,
}: AuthEmailInput) {
  const from = process.env.AUTH_EMAIL_FROM
  const resendApiKey = process.env.RESEND_API_KEY

  if (from && resendApiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        text,
        html,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to send authentication email.')
    }

    return
  }

  if (process.env.NODE_ENV !== 'production') {
    storeAuthPreview({
      type,
      to,
      subject,
      url: actionUrl,
    })

    console.info(
      `[auth] Preview email stored for ${to}. Open /dev/auth-previews to continue testing.`
    )

    return
  }

  throw new Error(
    'Authentication email delivery is not configured. Set AUTH_EMAIL_FROM and RESEND_API_KEY.'
  )
}

export function hasAuthEmailDelivery() {
  return Boolean(
    (process.env.AUTH_EMAIL_FROM && process.env.RESEND_API_KEY) ||
      process.env.NODE_ENV !== 'production' ||
      getAuthPreviews()
  )
}
