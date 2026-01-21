/**
 * 边缘右滑关闭（Edge-swipe back）
 *
 * 设计目标（KISS）：
 * - 仅从屏幕左侧一小段边缘区域触发，避免与内容滚动/点击冲突
 * - 通过“方向锁定”区分横向返回与纵向滚动
 * - 提供 onDrag 回调用于跟手动画（可选），onClose 用于真正关闭
 */

export type EdgeSwipeCloseOptions = {
  /** 是否启用（通常与 visible/open 绑定） */
  enabled: () => boolean
  /** 关闭时执行（例如 emit close / update:open=false） */
  onClose: () => void
  /** 获取容器宽度（px），用于阈值计算（全屏 overlay = windowWidth） */
  getWidthPx: () => number
  /** 拖拽回调：dx 为向右拖拽距离（px），可用于 transform 跟手 */
  onDrag?: (dx: number) => void

  /** 左侧边缘触发区宽度（px） */
  edgePx?: number
  /** 方向锁定阈值（px）：移动超过该值后才决定横/纵向 */
  lockPx?: number
  /** 关闭阈值比例（相对宽度） */
  closeThresholdRatio?: number
  /** 关闭阈值最小像素（避免小屏过小） */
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

  const reset = () => {
    tracking = false
    locked = false
    horizontal = false
    startX = 0
    startY = 0
    lastDx = 0
  }

  const onTouchStart = (e: TouchEvent) => {
    if (!options.enabled()) return
    const t = getTouch(e)
    if (!t) return
    // 仅允许从左边缘触发
    if (t.clientX > edgePx) return

    tracking = true
    locked = false
    horizontal = false
    startX = t.clientX
    startY = t.clientY
    lastDx = 0
  }

  const onTouchMove = (e: TouchEvent) => {
    if (!tracking) return
    if (!options.enabled()) {
      reset()
      return
    }

    const t = getTouch(e)
    if (!t) return

    const dx = t.clientX - startX
    const dy = t.clientY - startY

    // 方向锁定：先移动一小段距离再判断，避免误触
    if (!locked) {
      if (Math.abs(dx) < lockPx && Math.abs(dy) < lockPx) return
      locked = true
      horizontal = Math.abs(dx) > Math.abs(dy) && dx > 0
      // 如果更像纵向滚动，则放弃跟踪（让滚动自然发生）
      if (!horizontal) {
        reset()
        return
      }
    }

    // 已锁定横向：跟手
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
      // 未达到阈值：回弹
      options.onDrag?.(0)
    }

    reset()
  }

  return { onTouchStart, onTouchMove, onTouchEnd }
}

