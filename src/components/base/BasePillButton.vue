<template>
  <view
    class="base-pill-button"
    :class="{ 'is-active': active, 'is-disabled': disabled }"
    :style="wrapperStyle"
    hover-class="base-pill-button--pressed"
    :hover-start-time="0"
    :hover-stay-time="70"
    @click="handleClick"
  >
    <view class="base-pill-button__content">
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// BasePillButton（胶囊按钮）

const props = withDefaults(
  defineProps<{
    active?: boolean
    disabled?: boolean
    height?: string | number
    padding?: string
    radius?: string | number
    gap?: string | number
    bgColor?: string
    activeBgColor?: string
    color?: string
    activeColor?: string
  }>(),
  {
    active: false,
    disabled: false,
    height: '64rpx',
    padding: '0 16rpx',
    radius: '9999px',
    gap: '8rpx',
    bgColor: 'var(--app-field-bg)',
    activeBgColor: '#000000',
    color: '#1a1a1a',
    activeColor: '#ffffff'
  }
)

const emit = defineEmits<{
  (e: 'click', event: any): void
}>()

const toCssSize = (value: string | number) => (typeof value === 'number' ? `${value}px` : value)

const wrapperStyle = computed<Record<string, string>>(() => ({
  height: toCssSize(props.height),
  padding: props.padding,
  borderRadius: toCssSize(props.radius),
  gap: toCssSize(props.gap),
  '--base-pill-bg': props.bgColor,
  '--base-pill-active-bg': props.activeBgColor,
  '--base-pill-color': props.color,
  '--base-pill-active-color': props.activeColor
}))

const handleClick = (event: any) => {
  if (props.disabled) return
  emit('click', event)
}
</script>

<style lang="scss" scoped>
.base-pill-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  background-color: var(--base-pill-bg);
  color: var(--base-pill-color);
}

.base-pill-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.base-pill-button--pressed {
  background-color: var(--base-pill-active-bg);
  color: var(--base-pill-active-color);
}

.is-active {
  background-color: var(--base-pill-active-bg);
  color: var(--base-pill-active-color);
}

.is-disabled {
  opacity: 0.5;
}
</style>
