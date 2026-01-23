<template>
  <view
    class="base-pressable"
    :class="{ 'is-disabled': disabled }"
    :style="wrapperStyle"
    hover-class="base-pressable--pressed"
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
 * BasePressable
 *
 * 设计目标：
 * - 收口“可点击卡片/列表项”的按压反馈（缩放/透明度/可选背景）（DRY / KISS）
 * - 业务侧只关心点击逻辑，交互反馈由基座组件统一（SRP / DIP）
 * - 仅保留当前项目明确需要的最小能力（YAGNI / ISP）
 */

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

const toCssSize = (value: string | number) => (typeof value === 'number' ? `${value}px` : value)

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
  display: block;
  box-sizing: border-box;
  transition: transform 0.15s ease, opacity 0.15s ease, background-color 0.15s ease;
}

.base-pressable--pressed {
  transform: scale(var(--base-pressable-pressed-scale));
  opacity: var(--base-pressable-pressed-opacity);
  background-color: var(--base-pressable-pressed-bg);
}

.is-disabled {
  opacity: 0.5;
}
</style>
