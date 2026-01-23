<template>
  <view
    class="base-icon-button"
    :class="{ 'is-disabled': disabled }"
    :style="wrapperStyle"
    hover-class="base-icon-button--active"
    :hover-start-time="0"
    :hover-stay-time="70"
    @click="handleClick"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// BaseIconButton（图标按钮）

const props = withDefaults(
  defineProps<{
    size?: string | number
    radius?: string | number
    bgColor?: string
    activeBgColor?: string
    pressedScale?: number
    disabled?: boolean
  }>(),
  {
    size: '64rpx',
    radius: '9999px',
    bgColor: 'transparent',
    activeBgColor: 'rgba(0, 0, 0, 0.04)',
    pressedScale: 1,
    disabled: false
  }
)

const emit = defineEmits<{
  (e: 'click', event: any): void
}>()

const toCssSize = (value: string | number) => (typeof value === 'number' ? `${value}px` : value)

const wrapperStyle = computed<Record<string, string>>(() => ({
  width: toCssSize(props.size),
  height: toCssSize(props.size),
  borderRadius: toCssSize(props.radius),
  '--base-icon-button-bg': props.bgColor,
  '--base-icon-button-active-bg': props.activeBgColor,
  '--base-icon-button-pressed-scale': String(props.pressedScale)
}))

const handleClick = (event: any) => {
  if (props.disabled) return
  emit('click', event)
}
</script>

<style lang="scss" scoped>
.base-icon-button {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--base-icon-button-bg);
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.15s ease;
}

.base-icon-button--active {
  background-color: var(--base-icon-button-active-bg);
  transform: scale(var(--base-icon-button-pressed-scale));
}

.is-disabled {
  opacity: 0.5;
  cursor: default;
}
</style>

