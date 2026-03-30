export type ToastIcon = NonNullable<UniApp.ShowToastOptions['icon']>

export interface ToastOptions extends Omit<UniApp.ShowToastOptions, 'title'> {}

type ToastKind = 'info' | 'success'

let h5ToastTimer: ReturnType<typeof setTimeout> | null = null
let h5ToastRafId: number | null = null
let h5ToastRoot: HTMLDivElement | null = null
let h5ToastIcon: HTMLDivElement | null = null
let h5ToastText: HTMLDivElement | null = null
let h5ToastToken = 0

const H5_TOAST_STYLE_ID = 'mall-ease-toast-style'

const isH5DomAvailable = () => typeof window !== 'undefined' && typeof document !== 'undefined'

const ensureH5ToastStyle = () => {
  if (!isH5DomAvailable()) return
  if (document.getElementById(H5_TOAST_STYLE_ID)) return

  const style = document.createElement('style')
  style.id = H5_TOAST_STYLE_ID
  style.textContent = `
    .mall-ease-toast {
      position: fixed;
      left: 50%;
      top: calc(env(safe-area-inset-top, 0px) + 52px);
      z-index: 99999;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      width: max-content;
      max-width: min(calc(100vw - 40px), 320px);
      padding: 6px 10px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.96);
      color: #111827;
      box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
      border: 1px solid rgba(229, 231, 235, 0.9);
      transform: translate(-50%, -10px) scale(0.98);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s ease;
      box-sizing: border-box;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    .mall-ease-toast.is-visible {
      opacity: 1;
      transform: translate(-50%, 0) scale(1);
    }
    .mall-ease-toast__icon {
      display: none;
      flex-shrink: 0;
      width: 18px;
      height: 18px;
      border-radius: 999px;
      align-items: center;
      justify-content: center;
      background: #111827;
      color: #fff;
    }
    .mall-ease-toast.is-success .mall-ease-toast__icon {
      display: inline-flex;
    }
    .mall-ease-toast__text {
      font-size: 12px;
      line-height: 1.15;
      font-weight: 500;
      word-break: break-word;
      text-align: center;
      flex: none;
    }
    .mall-ease-toast.is-success .mall-ease-toast__text {
      text-align: left;
    }
  `
  document.head.appendChild(style)
}

const ensureH5ToastNode = () => {
  if (!isH5DomAvailable()) return null
  if (h5ToastRoot && h5ToastIcon && h5ToastText) return h5ToastRoot

  ensureH5ToastStyle()

  h5ToastRoot = document.createElement('div')
  h5ToastRoot.className = 'mall-ease-toast'

  h5ToastIcon = document.createElement('div')
  h5ToastIcon.className = 'mall-ease-toast__icon'
  h5ToastIcon.innerHTML =
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>'

  h5ToastText = document.createElement('div')
  h5ToastText.className = 'mall-ease-toast__text'

  h5ToastRoot.appendChild(h5ToastIcon)
  h5ToastRoot.appendChild(h5ToastText)
  document.body.appendChild(h5ToastRoot)

  return h5ToastRoot
}

const hideH5Toast = () => {
  if (!h5ToastRoot) return
  h5ToastRoot.classList.remove('is-visible')
}

const clearH5ToastTimer = () => {
  if (!h5ToastTimer) return
  clearTimeout(h5ToastTimer)
  h5ToastTimer = null
}

const clearH5ToastFrame = () => {
  if (h5ToastRafId === null) return
  if (typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(h5ToastRafId)
  }
  h5ToastRafId = null
}

const showH5Toast = (message: string, type: ToastKind, duration: number) => {
  const root = ensureH5ToastNode()
  if (!root || !h5ToastText) return false

  clearH5ToastTimer()
  clearH5ToastFrame()

  const currentToken = ++h5ToastToken
  root.className = `mall-ease-toast is-${type}`
  h5ToastText.textContent = message

  const applyVisible = () => {
    if (currentToken !== h5ToastToken) return
    root.classList.add('is-visible')
    h5ToastRafId = null
  }

  if (typeof requestAnimationFrame === 'function') {
    h5ToastRafId = requestAnimationFrame(applyVisible)
  } else {
    applyVisible()
  }

  if (duration > 0) {
    h5ToastTimer = setTimeout(() => {
      if (currentToken !== h5ToastToken) return
      hideH5Toast()
      h5ToastTimer = null
    }, duration)
  }

  return true
}

export function toast(title: string, options: ToastOptions = {}): void {
  const message = String(title ?? '').trim()
  if (!message) return

  const duration = Math.max(800, Number(options.duration ?? 2000) || 2000)
  const type: ToastKind = options.icon === 'success' ? 'success' : 'info'

  if (showH5Toast(message, type, duration)) return

  uni.showToast({
    title: message,
    icon: options.icon ?? 'none',
    duration,
    mask: options.mask ?? false,
    ...options
  })
}

export function toastSuccess(title: string, duration = 2000): void {
  toast(title, { icon: 'success', duration })
}

export function toastLoading(title = '加载中...', mask = true): void {
  uni.showLoading({ title, mask })
}

export function hideLoading(): void {
  uni.hideLoading()
}

export interface ConfirmOptions extends Omit<UniApp.ShowModalOptions, 'success' | 'fail' | 'complete'> {}

export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve, reject) => {
    uni.showModal({
      title: options.title ?? '提示',
      content: options.content ?? '',
      showCancel: options.showCancel ?? true,
      cancelText: options.cancelText,
      confirmText: options.confirmText,
      cancelColor: options.cancelColor,
      confirmColor: options.confirmColor,
      editable: options.editable,
      placeholderText: options.placeholderText,
      success: (res) => resolve(!!res.confirm),
      fail: (err) => reject(err)
    })
  })
}

export async function alert(options: Omit<ConfirmOptions, 'showCancel'>): Promise<void> {
  await confirm({ ...options, showCancel: false })
}
