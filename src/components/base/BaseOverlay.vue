<template>
  <view
    class="base-overlay"
    :style="overlayStyle"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
    @touchcancel="handleTouchEnd"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
  zIndex?: number
  swipeBack?: boolean
  swipeEdgeWidth?: number
  swipeTriggerDistance?: number
  swipeMaxOffsetY?: number
  }>(),
  {
    swipeBack: false,
    swipeEdgeWidth: 28,
    swipeTriggerDistance: 72,
    swipeMaxOffsetY: 56
  }
)

const emit = defineEmits<{
  (e: 'back'): void
}>()

let tracking = false
let triggered = false
let startX = 0
let startY = 0

const getTouchPoint = (event: any) => {
  const t = event?.touches?.[0] || event?.changedTouches?.[0]
  if (!t) return null
  const x = Number(t.pageX ?? t.clientX ?? 0)
  const y = Number(t.pageY ?? t.clientY ?? 0)
  return { x, y }
}

const resetTrack = () => {
  tracking = false
  triggered = false
  startX = 0
  startY = 0
}

const handleTouchStart = (event: any) => {
  if (!props.swipeBack) return
  const point = getTouchPoint(event)
  if (!point) return

  if (point.x > props.swipeEdgeWidth) {
    resetTrack()
    return
  }

  tracking = true
  triggered = false
  startX = point.x
  startY = point.y
}

const handleTouchMove = (event: any) => {
  if (!props.swipeBack || !tracking || triggered) return
  const point = getTouchPoint(event)
  if (!point) return

  const dx = point.x - startX
  const dy = point.y - startY
  if (dx <= 0) return

  if (Math.abs(dy) > props.swipeMaxOffsetY) {
    tracking = false
    return
  }

  if (dx >= props.swipeTriggerDistance) {
    triggered = true
    tracking = false
    emit('back')
  }
}

const handleTouchEnd = () => {
  resetTrack()
}

const overlayStyle = computed(() => {
  if (!Number.isFinite(props.zIndex)) return {}
  return { zIndex: String(props.zIndex) }
})
</script>

<style lang="scss" scoped>
.base-overlay {
  @include app-fullscreen-fixed();
  background: transparent;
}
</style>

