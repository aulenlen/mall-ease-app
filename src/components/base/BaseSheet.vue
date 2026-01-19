<template>
  <view v-if="rendered" class="base-sheet" :style="{ zIndex: String(zIndex) }">
    <view
      class="base-sheet__mask"
      :class="{ 'is-open': open }"
      @click="handleMaskClick"
    />

    <view
      class="base-sheet__panel"
      :class="{ 'is-open': open }"
      :style="panelStyle"
    >
      <!-- 顶部把手：用于“提示可拖拽” + 承载下滑关闭手势（避免与内容滚动冲突） -->
      <view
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
import { computed, ref, watch } from 'vue'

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
    zIndex?: number
    closeOnMask?: boolean
    swipeToClose?: boolean
    showClose?: boolean
    closeSwipeThreshold?: number
  }>(),
  {
    title: '',
    maxHeightRatio: 0.86,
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

const rendered = ref(props.open)
let closeTimer: number | undefined

watch(
  () => props.open,
  (next) => {
    if (next) {
      if (closeTimer) {
        clearTimeout(closeTimer)
        closeTimer = undefined
      }
      rendered.value = true
      emit('open')
      return
    }

    emit('close')
    // 等动画结束后再卸载，避免闪烁/穿透
    closeTimer = setTimeout(() => {
      rendered.value = false
      closeTimer = undefined
    }, TRANSITION_MS) as unknown as number

    // 收起时重置拖拽状态
    isDragging.value = false
    dragOffsetY.value = 0
  }
)

const close = () => {
  emit('update:open', false)
}

const handleMaskClick = () => {
  if (!props.closeOnMask) return
  close()
}

const normalizedMaxHeightRatio = computed(() => {
  const ratio = props.maxHeightRatio
  if (!Number.isFinite(ratio)) return 0.86
  return Math.min(1, Math.max(0.3, ratio))
})

const panelStyle = computed(() => {
  const style: Record<string, string> = {
    maxHeight: `${Math.round(normalizedMaxHeightRatio.value * 1000) / 10}vh`
  }

  if (isDragging.value) {
    style.transform = `translateY(${dragOffsetY.value}px)`
    style.transition = 'none'
  }

  return style
})

// 下滑关闭（只绑定到顶部把手区域）
const startY = ref(0)
const dragOffsetY = ref(0)
const isDragging = ref(false)

const handleTouchStart = (e: TouchEvent) => {
  if (!props.open || !props.swipeToClose) return
  startY.value = e.touches?.[0]?.clientY ?? 0
  dragOffsetY.value = 0
  isDragging.value = true
}

const handleTouchMove = (e: TouchEvent) => {
  if (!isDragging.value) return
  const currentY = e.touches?.[0]?.clientY ?? 0
  const delta = currentY - startY.value
  dragOffsetY.value = Math.max(0, delta)
}

const handleTouchEnd = () => {
  if (!isDragging.value) return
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
  background: $theme-white;
  border-top-left-radius: 24rpx;
  border-top-right-radius: 24rpx;
  box-shadow: 0 -12rpx 40rpx rgba(0, 0, 0, 0.08);
  transform: translateY(100%);
  transition: transform 0.28s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding-bottom: env(safe-area-inset-bottom);

  &.is-open {
    transform: translateY(0);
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
  height: 0; // 关键：确保 scroll-view 在 flex 容器中正确滚动
  padding: 32rpx;
}

.base-sheet__footer {
  padding: 24rpx 32rpx calc(env(safe-area-inset-bottom) + 24rpx);
  border-top: 1rpx solid $theme-gray-100;
  background: $theme-white;
}
</style>
