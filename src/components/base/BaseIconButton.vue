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

/**
 * BaseIconButton
 *
 * 设计目标：
 * - 收口全项目“图标按钮”的点击区域/圆角/按压态（DRY / KISS）
 * - 业务侧只依赖 Base 组件（DIP），避免到处手写 .icon-btn/.action-btn/.toggle-btn
 * - 仅暴露当前项目需要的最小参数（YAGNI / ISP）
 */

const props = withDefaults(
  defineProps<{
    size?: string | number
    radius?: string | number
    bgColor?: string
    activeBgColor?: string
    disabled?: boolean
  }>(),
  {
    size: '64rpx',
    radius: '9999px',
    bgColor: 'transparent',
    activeBgColor: 'rgba(0, 0, 0, 0.04)',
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
  '--base-icon-button-active-bg': props.activeBgColor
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
}

.base-icon-button--active {
  background-color: var(--base-icon-button-active-bg);
}

.is-disabled {
  opacity: 0.5;
  cursor: default;
}
</style>

