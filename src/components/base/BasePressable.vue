<template>
  <view
    class="base-pressable"
    :class="{ 'is-disabled': disabled }"
    :style="wrapperStyle"
    :hover-class="hoverClass"
    :hover-start-time="0"
    :hover-stay-time="70"
    @click="handleClick"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { toCssSize } from '@/utils/css'

// BasePressable（按压容器）

const props = withDefaults(
  defineProps<{
    disabled?: boolean
    pressedScale?: number
    pressedOpacity?: number
    pressedBgColor?: string
    radius?: string | number
  }>(),
  {
    disabled: false,
    pressedScale: 0.98,
    pressedOpacity: 1,
    pressedBgColor: 'transparent',
    radius: ''
  }
)

const emit = defineEmits<{
  (e: 'click', event: any): void
}>()

const hoverClass = computed(() => (props.disabled ? '' : 'base-pressable--pressed'))

const wrapperStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {
    '--base-pressable-pressed-scale': String(props.pressedScale),
    '--base-pressable-pressed-opacity': String(props.pressedOpacity),
    '--base-pressable-pressed-bg': props.pressedBgColor
  }

  if (props.radius !== '') {
    style.borderRadius = toCssSize(props.radius)
  }

  return style
})

const handleClick = (event: any) => {
  if (props.disabled) return
  emit('click', event)
}
</script>

<style lang="scss" scoped>
.base-pressable {
  box-sizing: border-box;
  transition: transform $app-motion-fast ease, opacity $app-motion-fast ease, background-color $app-motion-fast ease;
}

.base-pressable.base-pressable--pressed {
  transform: scale(var(--base-pressable-pressed-scale));
  opacity: var(--base-pressable-pressed-opacity);
  background-color: var(--base-pressable-pressed-bg);
}

.is-disabled {
  opacity: 0.5;
}
</style>
