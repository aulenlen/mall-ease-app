<template>
  <view class="base-card" :class="{ 'is-disabled': disabled }" :style="cardStyle">
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { toCssSize } from '@/utils/css'

// BaseCard（基础卡片容器）

const props = withDefaults(
  defineProps<{
    padding?: string
    radius?: string | number
    background?: string
    border?: string
    shadow?: string
    disabled?: boolean
  }>(),
  {
    padding: '',
    radius: 'var(--app-radius-md)',
    background: 'var(--app-surface, #ffffff)',
    border: '',
    shadow: '',
    disabled: false
  }
)

const cardStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {
    backgroundColor: props.background
  }

  if (props.padding) style.padding = props.padding
  if (props.border) style.border = props.border
  if (props.shadow) style.boxShadow = props.shadow

  if (props.radius !== '') {
    style.borderRadius = toCssSize(props.radius)
  }

  return style
})
</script>

<style lang="scss" scoped>
.base-card {
  box-sizing: border-box;
}

.is-disabled {
  opacity: 0.6;
}
</style>

