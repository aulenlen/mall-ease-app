<template>
  <BasePressable
    class="base-pill-button"
    :class="{ 'is-active': active }"
    :style="wrapperStyle"
    :disabled="disabled"
    :radius="radius"
    :pressed-scale="1"
    :pressed-opacity="1"
    :pressed-bg-color="activeBgColor"
    @click="emit('click', $event)"
  >
    <view class="base-pill-button__content">
      <slot />
    </view>
  </BasePressable>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { toCssSize } from '@/utils/css'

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
    radius: 'var(--app-radius-pill)',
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

const wrapperStyle = computed<Record<string, string>>(() => ({
  height: toCssSize(props.height),
  padding: props.padding,
  gap: toCssSize(props.gap),
  '--base-pill-bg': props.bgColor,
  '--base-pill-active-bg': props.activeBgColor,
  '--base-pill-color': props.color,
  '--base-pill-active-color': props.activeColor
}))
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

.base-pill-button.base-pressable--pressed {
  color: var(--base-pill-active-color);
}

.is-active {
  background-color: var(--base-pill-active-bg);
  color: var(--base-pill-active-color);
}
</style>
