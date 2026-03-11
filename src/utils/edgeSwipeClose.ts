export type EdgeSwipeCloseOptions = {
  enabled: () => boolean
  onClose: () => void
  getWidthPx: () => number
  onDrag?: (dx: number) => void
  onTrackingChange?: (tracking: boolean) => void
  edgePx?: number
  lockPx?: number
  closeThresholdRatio?: number
  closeThresholdMinPx?: number
}

type TouchPoint = { clientX: number; clientY: number }

const getTouch = (e: TouchEvent): TouchPoint | null => {
  const t = e.touches?.[0] ?? e.changedTouches?.[0]
  if (!t) return null
  return { clientX: t.clientX, clientY: t.clientY }
}

export const createEdgeSwipeClose = (options: EdgeSwipeCloseOptions) => {
  const edgePx = options.edgePx ?? 24
  const lockPx = options.lockPx ?? 12
  const closeThresholdRatio = options.closeThresholdRatio ?? 0.25
  const closeThresholdMinPx = options.closeThresholdMinPx ?? 80

  let tracking = false
  let locked = false
  let horizontal = false
  let startX = 0
  let startY = 0
  let lastDx = 0
  let swiping = false

  const setTracking = (next: boolean) => {
    if (tracking === next) return
    tracking = next
    options.onTrackingChange?.(next)
  }

  const reset = () => {
    setTracking(false)
    locked = false
    horizontal = false
    startX = 0
    startY = 0
    lastDx = 0
    swiping = false
  }

  const onTouchStart = (e: TouchEvent) => {
    if (!options.enabled()) return
    const t = getTouch(e)
    if (!t) return
    if (t.clientX > edgePx) return

    setTracking(true)
    locked = false
    horizontal = false
    startX = t.clientX
    startY = t.clientY
    lastDx = 0
  }

  const onTouchMove = (e: TouchEvent) => {
    if (!tracking) return

    // 只要从边缘开始追踪，就先锁住默认滚动
    try { e.preventDefault() } catch {}

    if (!options.enabled()) {
      reset()
      return
    }

    const t = getTouch(e)
    if (!t) return

    const dx = t.clientX - startX
    const dy = t.clientY - startY

    if (!locked) {
      if (Math.abs(dx) < lockPx && Math.abs(dy) < lockPx) return
      locked = true
      horizontal = Math.abs(dx) > Math.abs(dy) && dx > 0
      if (!horizontal) {
        reset()
        return
      }
      swiping = true
    }

    const width = Math.max(1, options.getWidthPx())
    lastDx = Math.min(Math.max(0, dx), width)
    options.onDrag?.(lastDx)
  }

  const onTouchEnd = () => {
    if (!tracking) return

    const width = Math.max(1, options.getWidthPx())
    const threshold = Math.max(closeThresholdMinPx, width * closeThresholdRatio)
    const shouldClose = horizontal && lastDx >= threshold

    if (shouldClose) {
      options.onClose()
    } else {
      options.onDrag?.(0)
    }

    reset()
  }

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    get isSwiping() {
      return swiping
    }
  }
}
