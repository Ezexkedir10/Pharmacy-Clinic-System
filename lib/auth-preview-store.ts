type AuthPreview = {
  id: string
  type: 'verification' | 'password-reset'
  to: string
  subject: string
  url: string
  createdAt: string
}

const previews = globalThis as typeof globalThis & {
  __authEmailPreviews__?: AuthPreview[]
}

function getStore() {
  if (!previews.__authEmailPreviews__) {
    previews.__authEmailPreviews__ = []
  }

  return previews.__authEmailPreviews__
}

export function storeAuthPreview(preview: Omit<AuthPreview, 'id' | 'createdAt'>) {
  const store = getStore()

  store.unshift({
    ...preview,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  })

  previews.__authEmailPreviews__ = store.slice(0, 20)
}

export function getAuthPreviews() {
  return getStore()
}
