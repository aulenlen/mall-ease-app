<template>
  <view
    v-if="rendered"
    class="base-sheet"
    :class="[`is-${placement}`]"
    :style="{ zIndex: String(zIndex) }"
    @touchstart="handleEdgeTouchStart"
    @touchmove="handleEdgeTouchMove"
    @touchend="handleEdgeTouchEnd"
  >
    <view
      class="base-sheet__mask"
      :class="{ 'is-open': isVisible }"
      @click="handleMaskClick"
    />

    <view
      class="base-sheet__panel"
      :class="[`is-${placement}`, { 'is-open': isVisible, 'has-footer': hasFooter }]"
      :style="panelStyle"
    >
      <!-- 顶部把手：用于“提示可拖拽” + 承载下滑关闭手势（避免与内容滚动冲突） -->
      <view
        v-if="swipeToClose && placement === 'bottom'"
        class="base-sheet__handle-area"
        @touchstart.stop="handleTouchStart"
        @touchmove.stop.prevent="handleTouchMove"
        @touchend.stop="handleTouchEnd"
      >
        <view class="base-sheet__handle" />
      </view>

      <!-- Header：可被 slot 覆盖（例如放标题 + 关闭按钮） -->
      <view v-if="$slots.header || title" class="base-sheet__header">
        <slot name="header">
          <text class="base-sheet__title">{{ title }}</text>
          <view v-if="showClose" class="base-sheet__close" @click="close">
            <text class="base-sheet__close-text">关闭</text>
          </view>
        </slot>
      </view>

      <!-- Content：默认提供滚动（自适应高度：内容少时贴合，内容多时内部滚动） -->
      <scroll-view scroll-y class="base-sheet__content">
        <slot />
      </scroll-view>

      <!-- Footer：常用于“重置/确定”等固定操作 -->
      <view v-if="$slots.footer" class="base-sheet__footer">
        <slot name="footer" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick, useSlots } from 'vue'
import { createEdgeSwipeClose } from '@/utils/edgeSwipeClose'

/**
 * BaseSheet（底部弹层）
 *
 * 设计目标：
 * - 只负责通用弹层能力：遮罩、动画、下滑关闭、内容滚动（SRP）
 * - 业务 UI（筛选内容、按钮文案等）由 slot 注入（OCP）
 * - 把“手势区域”限制在顶部把手，避免与内容滚动打架（KISS）
 */

const TRANSITION_MS = 280

const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    maxHeightRatio?: number
    /**
     * 是否固定弹层高度为 maxHeightRatio 对应的高度。
     * - true：面板高度恒定，内容在内部滚动（适合“筛选面板”这类内容会动态变化的场景，避免打开时高度闪变）
     * - false：面板高度随内容自适应（默认）
     */
    fixedHeight?: boolean
    /**
     * 弹层出现位置：
     * - bottom：底部上滑（默认）
     * - right：右侧抽屉（用于“筛选面板”等场景）
     */
    placement?: 'bottom' | 'right'
    /** 右侧抽屉宽度比例（0~1），仅 placement=right 生效 */
    maxWidthRatio?: number
    zIndex?: number
    closeOnMask?: boolean
    swipeToClose?: boolean
    showClose?: boolean
    closeSwipeThreshold?: number
  }>(),
  {
    title: '',
    maxHeightRatio: 0.86,
    fixedHeight: false,
    placement: 'bottom',
    maxWidthRatio: 0.86,
    zIndex: 200,
    closeOnMask: true,
    swipeToClose: true,
    showClose: true,
    closeSwipeThreshold: 90
  }
)

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
  (e: 'open'): void
  (e: 'close'): void
}>()

const slots = useSlots()
const hasFooter = computed(() => !!slots.footer)

// --- State Definitions (Moved to top) ---

// 控制 DOM 是否存在
const rendered = ref(props.open)
// 控制 CSS 动画类名 (is-open)
const isVisible = ref(props.open)

// 下滑关闭（只绑定到顶部把手区域）
const startY = ref(0)
const dragOffsetY = ref(0)
const isDragging = ref(false)

let closeTimer: number | undefined

// 右侧抽屉：边缘右滑关闭（Edge-swipe back）
const dragOffsetX = ref(0)
const isEdgeSwiping = ref(false)

const getWindowWidthPx = () => {
  try {
    return Number(uni.getSystemInfoSync().windowWidth) || 375
  } catch {
    return 375
  }
}

const getPanelWidthPx = () => {
  const ratio = Number(props.maxWidthRatio)
  const safeRatio = Number.isFinite(ratio) ? Math.min(1, Math.max(0.3, ratio)) : 0.86
  return Math.round(getWindowWidthPx() * safeRatio)
}

const edgeSwipe = createEdgeSwipeClose({
  enabled: () => props.open && props.swipeToClose && props.placement === 'right',
  getWidthPx: () => getPanelWidthPx(),
  onDrag: (dx) => {
    isEdgeSwiping.value = dx > 0
    dragOffsetX.value = dx
  },
  onClose: () => close()
})

// --- Computed ---

const normalizedMaxHeightRatio = computed(() => {
  const ratio = props.maxHeightRatio
  if (!Number.isFinite(ratio)) return 0.86
  return Math.min(1, Math.max(0.3, ratio))
})

const panelStyle = computed(() => {
  const style: Record<string, string> = {}

  if (props.placement === 'right') {
    const ratio = Number(props.maxWidthRatio)
    const safeRatio = Number.isFinite(ratio) ? Math.min(1, Math.max(0.3, ratio)) : 0.86
    const width = `${Math.round(safeRatio * 1000) / 10}vw`
    style.width = width
    style.maxWidth = width
  } else {
    const maxHeight = `${Math.round(normalizedMaxHeightRatio.value * 1000) / 10}vh`
    style.maxHeight = maxHeight

    // 固定高度：让打开/加载过程中“内容变多”不会推高面板，避免出现“先半屏后全屏”的闪变。
    if (props.fixedHeight) {
      style.height = maxHeight
    }
  }

  if (isDragging.value) {
    style.transform = `translateY(${dragOffsetY.value}px)`
    style.transition = 'none'
  }

  if (isEdgeSwiping.value) {
    style.transform = `translateX(${dragOffsetX.value}px)`
    style.transition = 'none'
  }

  return style
})

// --- Methods ---

const close = () => {
  emit('update:open', false)
}

const handleMaskClick = () => {
  if (!props.closeOnMask) return
  close()
}

// 右侧抽屉：边缘右滑关闭（只从左侧边缘触发，尽量不影响内容滚动）
const handleEdgeTouchStart = (e: TouchEvent) => {
  if (props.placement !== 'right') return
  edgeSwipe.onTouchStart(e)
}
const handleEdgeTouchMove = (e: TouchEvent) => {
  if (props.placement !== 'right') return
  edgeSwipe.onTouchMove(e)
}
const handleEdgeTouchEnd = () => {
  if (props.placement !== 'right') return
  edgeSwipe.onTouchEnd()
}

const handleTouchStart = (e: TouchEvent) => {
  if (!props.open || !props.swipeToClose) return
  if (props.placement !== 'bottom') return
  startY.value = e.touches?.[0]?.clientY ?? 0
  dragOffsetY.value = 0
  isDragging.value = true
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging.value) return
  if (props.placement !== 'bottom') return
  const currentY = e.touches?.[0]?.clientY ?? 0
  const delta = currentY - startY.value
  dragOffsetY.value = Math.max(0, delta)
}

const handleTouchEnd = () => {
  if (!isDragging.value) return
  if (props.placement !== 'bottom') return
  const threshold = props.closeSwipeThreshold
  isDragging.value = false

  if (dragOffsetY.value >= threshold) {
    dragOffsetY.value = 0
    close()
    return
  }

  // 未达到阈值，回弹
  dragOffsetY.value = 0
}

// --- Watchers ---

watch(
  () => props.open,
  async (next) => {
    if (next) {
      if (closeTimer) {
        clearTimeout(closeTimer)
        closeTimer = undefined
      }
      rendered.value = true
      
      await nextTick()

      setTimeout(() => {
        isVisible.value = true
        emit('open')
      }, 50)
      
      return
    }

    emit('close')
    isVisible.value = false
    isEdgeSwiping.value = false
    dragOffsetX.value = 0
    
    closeTimer = setTimeout(() => {
      rendered.value = false
      closeTimer = undefined
    }, TRANSITION_MS) as unknown as number

    isDragging.value = false
    dragOffsetY.value = 0
  }
)
</script>

<style lang="scss" scoped>
.base-sheet {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.base-sheet__mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  opacity: 0;
  transition: opacity 0.28s ease;
  pointer-events: none;

  &.is-open {
    opacity: 1;
    pointer-events: auto;
  }
}

.base-sheet__panel {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: $app-surface;
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx;
  box-shadow: 0 -12rpx 40rpx rgba(0, 0, 0, 0.08);
  transform: translateY(100%);
  transition: transform 0.28s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  &.is-open {
    transform: translateY(0);
  }

  &.is-right {
    top: 0;
    bottom: 0;
    left: auto;
    border-top-left-radius: 0;
    border-top-right-radius: 0;
    box-shadow: -12rpx 0 40rpx rgba(0, 0, 0, 0.08);
    transform: translateX(100%);
  }

  &.is-right.is-open {
    transform: translateX(0);
  }
}

.base-sheet__handle-area {
  padding: 16rpx 0 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.base-sheet__handle {
  width: 72rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background: $theme-gray-300;
}

.base-sheet__header {
  padding: 8rpx 32rpx 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1rpx solid $theme-gray-100;
}

.base-sheet__title {
  font-size: 32rpx;
  font-weight: 700;
  color: $theme-black;
}

.base-sheet__close {
  padding: 8rpx;
}

.base-sheet__close-text {
  font-size: 26rpx;
  color: $theme-gray-600;
}

.base-sheet__content {
  flex: 1;
  min-height: 0; // 修复：使用 min-height: 0 替代 height: 0，防止在部分机型上高度坍塌
  padding: 32rpx;
  padding-bottom: calc(32rpx + var(--app-safe-bottom));
}

.base-sheet__panel.has-footer .base-sheet__content {
  padding-bottom: 32rpx;
}

.base-sheet__footer {
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + var(--app-safe-bottom) + var(--app-bottom-gap));
  border-top: 1rpx solid $theme-gray-100;
  background: $app-surface;
}
</style>
