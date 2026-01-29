<template>
  <view class="base-overlay" :style="overlayStyle">
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  zIndex?: number
}>()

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

