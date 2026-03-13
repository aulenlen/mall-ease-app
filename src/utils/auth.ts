import { toast } from '@/utils/feedback'
import { useUserStore } from '@/stores/user'
import { useAuthOverlayStore } from '@/stores/authOverlay'

const LOGIN_PATH = '/pages/login/index'
const HOME_PATH = '/pages/home/index'

export function isIOSStandaloneWebApp() {
  try {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false

    const ua = String(navigator.userAgent || '')
    const isIOS = /iP(hone|od|ad)/.test(ua)
    if (!isIOS) return false

    const nav = navigator as any
    const standalone =
      nav?.standalone === true || window.matchMedia?.('(display-mode: standalone)')?.matches === true

    return standalone
  } catch {
    return false
  }
}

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

export function replaceH5PageUrl(path: string, query?: Record<string, any>) {
  if (typeof window === 'undefined') return false

  const safePath = String(path || '').trim()
  if (!safePath) return false

  const normalizedPath = safePath.startsWith('/') ? safePath : `/${safePath}`
  const nextHash = `#${buildUrl(normalizedPath, query)}`

  try {
    const base = window.location.href.split('#')[0]
    window.history.replaceState(window.history.state, '', `${base}${nextHash}`)
    return true
  } catch {
    return false
  }
}

export function hasPageHistory() {
  try {
    const pages = getCurrentPages?.() as any[]
    return Array.isArray(pages) && pages.length > 1
  } catch {
    return false
  }
}

export function navigateBackOrReLaunch(fallbackUrl: string) {
  if (hasPageHistory()) {
    uni.navigateBack()
    return
  }
  uni.reLaunch({ url: fallbackUrl })
}

export function openPage(options: {
  pageUrl: string
  standaloneUrl?: string
  checkAuth?: boolean
  silent?: boolean
  replace?: boolean
}) {
  const pageUrl = String(options.pageUrl || '').trim()
  if (!pageUrl) return false

  const standaloneUrl = String(options.standaloneUrl || pageUrl).trim() || pageUrl
  const standalone = isIOSStandaloneWebApp()
  const redirectUrl = standalone ? standaloneUrl : pageUrl

  if (options.checkAuth !== false && !checkLogin({ redirectUrl, silent: options.silent })) {
    return false
  }

  if (standalone) {
    uni.reLaunch({ url: standaloneUrl })
    return true
  }

  if (options.replace) {
    uni.redirectTo({ url: pageUrl })
    return true
  }

  uni.navigateTo({ url: pageUrl })
  return true
}

export function getCurrentPageUrl(): string {
  try {
    const pages = getCurrentPages?.() as any[]
    const current = pages?.[pages.length - 1]
    const route = String(current?.route || '')
    if (!route) return HOME_PATH

    const path = route.startsWith('/') ? route : `/${route}`
    const query = current?.options || {}
    return buildUrl(path, query)
  } catch {
    return HOME_PATH
  }
}

export function toLoginWithRedirect(redirectUrl?: string) {
  const redirect = redirectUrl || getCurrentPageUrl()
  const target = buildUrl(LOGIN_PATH, { redirect })

  if (isIOSStandaloneWebApp()) {
    const overlay = useAuthOverlayStore()
    overlay.openLogin(redirect)

    try {
      const pages = getCurrentPages?.() as any[]
      const current = pages?.[pages.length - 1]
      if (String(current?.route || '') !== 'pages/home/index') {
        uni.reLaunch({ url: HOME_PATH })
      }
    } catch {
      uni.reLaunch({ url: HOME_PATH })
    }

    return
  }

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

