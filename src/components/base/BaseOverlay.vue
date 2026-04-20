<template>
  <view
    v-if="internalShow"
    class="base-overlay"
    :class="{
      'is-visible': isAnimated && !isEdgeSwiping,
      'is-gesture-tracking': isEdgeTracking,
      'is-interactive': isAnimated || isEdgeTracking || isEdgeSwiping
    }"
    :style="overlayStyle"
    @touchstart="swipe.onTouchStart"
    @touchmove="swipe.onTouchMove"
    @touchend="swipe.onTouchEnd"
    @touchcancel="swipe.onTouchEnd"
  >
    <slot />
    <view
      v-if="isEdgeTracking"
      class="swipe-mask"
      @touchstart.stop.prevent
      @touchmove.stop.prevent
      @touchend.stop.prevent
      @touchcancel.stop.prevent
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { createEdgeSwipeClose } from '@/utils/edgeSwipeClose'
import { provideSwipeGestureTracking } from '@/utils/swipeGesture'

const props = withDefaults(
  defineProps<{
    visible?: boolean
    zIndex?: number
    swipeBack?: boolean
  }>(),
  {
    visible: true,
    swipeBack: false
  }
)

const emit = defineEmits<{
  (e: 'back'): void
}>()

// 内部 DOM 挂载
const internalShow = ref(false)
// CSS 过渡触发
const isAnimated = ref(false)

// 跟手拖拽状态
const dragOffsetX = ref(0)
const isEdgeTracking = ref(false)
const isEdgeSwiping = ref(false)

provideSwipeGestureTracking(isEdgeTracking)

const DURATION_MS = 300

const getWindowWidth = () => {
  try {
    return Number(uni.getSystemInfoSync().windowWidth) || 375
  } catch {
    return 375
  }
}

const swipe = createEdgeSwipeClose({
  enabled: () => props.swipeBack && isAnimated.value,
  getWidthPx: () => getWindowWidth(),
  onTrackingChange: (tracking) => {
    isEdgeTracking.value = tracking
    if (!tracking) dragOffsetX.value = 0
  },
  onDrag: (dx) => {
    isEdgeSwiping.value = dx > 0
    dragOffsetX.value = dx
  },
  onClose: () => {
    // 手势关闭：立即通知父组件更新 visible，滑出动画仍由当前组件完成
    isEdgeSwiping.value = false
    isAnimated.value = false
    emit('back')
  }
})

const overlayStyle = computed(() => {
  const style: Record<string, string> = {}
  if (Number.isFinite(props.zIndex)) {
    style.zIndex = String(props.zIndex)
  }
  if (isEdgeSwiping.value) {
    style.transform = `translateX(${dragOffsetX.value}px)`
    style.transition = 'none'
    style.touchAction = 'none'
  }
  return style
})

// 监听 visible 切换
watch(
  () => props.visible,
  async (val) => {
    if (val) {
      // 打开：挂载 DOM → nextTick → 触发 CSS 滑入
      internalShow.value = true
      await nextTick()
      // 再等一帧确保 DOM 渲染后添加 class
      requestAnimationFrame(() => {
        isAnimated.value = true
      })
    } else {
      // 关闭：CSS 滑出 → 延迟卸载 DOM
      isEdgeTracking.value = false
      isEdgeSwiping.value = false
      isAnimated.value = false
      setTimeout(() => {
        internalShow.value = false
      }, DURATION_MS)
    }
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.base-overlay {
  @include app-overlay-right();
  pointer-events: none;

  &.is-interactive {
    pointer-events: auto;
  }

  &.is-gesture-tracking {
    @include app-swipe-scroll-lock;
  }
}

.swipe-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: transparent;
}
</style>
