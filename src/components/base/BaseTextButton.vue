<template>
  <view
    class="base-text-button"
    :class="{ 'is-disabled': disabled, 'is-underline': underline }"
    :style="wrapperStyle"
    hover-class="base-text-button--pressed"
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
 * BaseTextButton
 *
 * 适用场景：
 * - “取消/更多/收起/清空”等轻量文字按钮
 *
 * 设计目标：
 * - 统一点击区域与按压态（DRY / KISS）
 * - 保持参数极简，只覆盖当前项目必需能力（YAGNI / ISP）
 */

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    padding?: string
    gap?: string | number
    fontSize?: string | number
    fontWeight?: string | number
    color?: string
    pressedOpacity?: number
    underline?: boolean
    underlineThickness?: string
    underlinePaddingBottom?: string
  }>(),
  {
    disabled: false,
    padding: '8rpx',
    gap: '4rpx',
    fontSize: '24rpx',
    fontWeight: 400,
    color: '#999999',
    pressedOpacity: 0.7,
    underline: false,
    underlineThickness: '2rpx',
    underlinePaddingBottom: '4rpx'
  }
)

const emit = defineEmits<{
  (e: 'click', event: any): void
}>()

const toCssSize = (value: string | number) => (typeof value === 'number' ? `${value}px` : value)

const wrapperStyle = computed<Record<string, string>>(() => ({
  padding: props.padding,
  gap: toCssSize(props.gap),
  fontSize: toCssSize(props.fontSize),
  fontWeight: String(props.fontWeight),
  color: props.color,
  '--base-text-pressed-opacity': String(props.pressedOpacity),
  '--base-text-underline-thickness': props.underlineThickness,
  '--base-text-underline-padding': props.underlinePaddingBottom
}))

const handleClick = (event: any) => {
  if (props.disabled) return
  emit('click', event)
}
</script>

<style lang="scss" scoped>
.base-text-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  line-height: 1;
}

.base-text-button--pressed {
  opacity: var(--base-text-pressed-opacity);
}

.is-disabled {
  opacity: 0.5;
}

.is-underline {
  padding-bottom: var(--base-text-underline-padding);
  border-bottom: var(--base-text-underline-thickness) solid currentColor;
}
</style>

