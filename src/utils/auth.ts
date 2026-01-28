import { toast } from '@/utils/feedback'
import { useUserStore } from '@/stores/user'

const LOGIN_PATH = '/pages/login/index'

function encodeQuery(query: Record<string, any>) {
  const pairs: string[] = []
  for (const [key, value] of Object.entries(query || {})) {
    if (value === undefined || value === null) continue
    const v = String(value)
    if (!v) continue
    pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`)
  }
  return pairs.join('&')
}

export function buildUrl(path: string, query?: Record<string, any>) {
  const qs = query ? encodeQuery(query) : ''
  return qs ? `${path}?${qs}` : path
}

export function getCurrentPageUrl(): string {
  try {
    const pages = getCurrentPages?.() as any[]
    const current = pages?.[pages.length - 1]
    const route = String(current?.route || '')
    if (!route) return '/pages/home/index'

    const path = route.startsWith('/') ? route : `/${route}`
    const query = current?.options || {}
    return buildUrl(path, query)
  } catch {
    return '/pages/home/index'
  }
}

export function toLoginWithRedirect(redirectUrl?: string) {
  const redirect = redirectUrl || getCurrentPageUrl()
  const target = buildUrl(LOGIN_PATH, { redirect })

  try {
    const pages = getCurrentPages?.() as any[]
    const current = pages?.[pages.length - 1]
    if (String(current?.route || '') === 'pages/login/index') return
  } catch {
    // ignore
  }

  uni.navigateTo({ url: target })
}

export function checkLogin(options?: { redirectUrl?: string; silent?: boolean }) {
  const user = useUserStore()
  if (user.isLoggedIn.value) return true

  if (!options?.silent) toast('请先登录')
  toLoginWithRedirect(options?.redirectUrl)
  return false
}

