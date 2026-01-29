<template>
  <up-tag
    class="base-chip"
    :class="[
      `variant-${variant}`,
      { 'is-selected': selected, 'is-disabled': disabled, 'is-closable': closable }
    ]"
    type="info"
    shape="circle"
    :size="upSize"
    :bgColor="bgColor"
    :color="textColor"
    :borderColor="borderColor"
    :textSize="textSize"
    :padding="padding"
    :borderRadius="borderRadius"
    :disabled="disabled"
    @click="handleClick"
  >
    <template #content>
      <view class="base-chip__content">
        <text class="base-chip__text">
          <slot />
        </text>
        <view v-if="$slots.suffix" class="base-chip__suffix">
          <slot name="suffix" />
        </view>
      </view>
    </template>
  </up-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue'

// BaseChip（基础胶囊）

type ChipSize = 'sm' | 'md'
type ChipVariant = 'soft' | 'outline'

const props = withDefaults(
  defineProps<{
    selected?: boolean
    disabled?: boolean
    closable?: boolean
    size?: ChipSize
    variant?: ChipVariant
  }>(),
  {
    selected: false,
    disabled: false,
    closable: false,
    size: 'md',
    variant: 'soft'
  }
)

const emit = defineEmits<{
  (e: 'click'): void
  (e: 'close'): void
}>()

const upSize = computed(() => (props.size === 'sm' ? 'mini' : 'medium'))
const variant = computed(() => props.variant)

const bgColor = computed(() => {
  if (variant.value === 'outline') return props.selected ? '#000000' : '#ffffff'
  return props.selected ? '#f5f0eb' : '#f9f9f9'
})

const textColor = computed(() => {
  if (variant.value === 'outline') return props.selected ? '#ffffff' : '#6b7280'
  return '#1f2937'
})

const borderColor = computed(() => {
  if (variant.value === 'outline') return props.selected ? '#000000' : '#e5e7eb'
  return 'transparent'
})

const textSize = computed(() => '22rpx')
const padding = computed(() => {
  if (variant.value === 'outline') {
    return props.size === 'sm' ? '12rpx 20rpx' : '16rpx 32rpx'
  }
  return props.size === 'sm' ? '10rpx 16rpx' : '12rpx 24rpx'
})

const borderRadius = computed(() => {
  return variant.value === 'outline' ? 'var(--app-radius-sm)' : 'var(--app-radius-pill)'
})

const handleClick = () => {
  if (props.disabled) return
  if (props.closable) {
    emit('close')
    return
  }
  emit('click')
}
</script>

<style lang="scss" scoped>
.base-chip {
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;

  &.is-disabled {
    opacity: 0.5;
  }
}

.base-chip.variant-soft:not(.is-selected):deep(.u-tag:active),
.base-chip.variant-outline:not(.is-selected):deep(.u-tag:active) {
  background-color: $theme-gray-100 !important;
}

.base-chip.variant-soft.is-selected:deep(.u-tag:active) {
  background-color: $theme-accent-100 !important;
}

.base-chip.variant-outline.is-selected:deep(.u-tag:active) {
  background-color: #000000 !important;
}

.base-chip__content {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
}

.base-chip__text {
  max-width: 520rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1;
}

.base-chip__suffix {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
