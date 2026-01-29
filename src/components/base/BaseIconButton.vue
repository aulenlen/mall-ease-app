<template>
  <BasePressable
    class="base-icon-button"
    :disabled="disabled"
    :radius="radius"
    :pressed-scale="pressedScale"
    :pressed-bg-color="activeBgColor"
    :style="wrapperStyle"
    @click="emit('click', $event)"
  >
    <slot />
  </BasePressable>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { toCssSize } from '@/utils/css'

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
    radius: 'var(--app-radius-pill)',
    bgColor: 'transparent',
    activeBgColor: 'var(--app-press-bg)',
    pressedScale: 1,
    disabled: false
  }
)

const emit = defineEmits<{
  (e: 'click', event: any): void
}>()

const wrapperStyle = computed<Record<string, string>>(() => ({
  width: toCssSize(props.size),
  height: toCssSize(props.size),
  '--base-icon-button-bg': props.bgColor
}))
</script>

<style lang="scss" scoped>
.base-icon-button {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--base-icon-button-bg);
  cursor: pointer;
}

.is-disabled {
  opacity: 0.5;
  cursor: default;
}
</style>

