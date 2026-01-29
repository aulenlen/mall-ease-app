<template>
  <BasePressable
    class="base-text-button"
    :class="{ 'is-underline': underline }"
    :style="wrapperStyle"
    :disabled="disabled"
    :pressed-scale="1"
    :pressed-opacity="pressedOpacity"
    @click="emit('click', $event)"
  >
    <slot />
  </BasePressable>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { toCssSize } from '@/utils/css'

// BaseTextButton（文字按钮）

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

const wrapperStyle = computed<Record<string, string>>(() => ({
  padding: props.padding,
  gap: toCssSize(props.gap),
  fontSize: toCssSize(props.fontSize),
  fontWeight: String(props.fontWeight),
  color: props.color,
  '--base-text-underline-thickness': props.underlineThickness,
  '--base-text-underline-padding': props.underlinePaddingBottom
}))
</script>

<style lang="scss" scoped>
.base-text-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  line-height: 1;
}

.is-underline {
  padding-bottom: var(--base-text-underline-padding);
  border-bottom: var(--base-text-underline-thickness) solid currentColor;
}
</style>
