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

/**
 * BasePillButton
 *
 * 适用场景：
 * - 顶部工具栏的“筛选/排序”等文字+图标按钮
 * - Banner 的 CTA（按压态需要反转颜色）
 *
 * 设计目标：
 * - 用一个 Base 组件统一胶囊按钮的尺寸、间距、按压态（DRY / KISS）
 * - 支持“激活态”（如筛选面板打开）而不再依赖各处手写 active class（SRP）
 */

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
