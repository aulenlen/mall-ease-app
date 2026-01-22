<template>
  <!-- 用成熟组件 up-tag 承担基础样式/跨端差异，BaseChip 只保留项目语义与最小 API（DRY / DIP） -->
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

/**
 * BaseChip（基础胶囊）
 *
 * 设计目标：
 * - 仅负责“展示 + 交互”这件事（SRP）
 * - 业务侧决定点击语义：选中（click）或移除（close）
 * - 不内置黑底风格，避免在不同页面显得突兀（KISS）
 */

type ChipSize = 'sm' | 'md'
type ChipVariant = 'soft' | 'outline'

const props = withDefaults(
  defineProps<{
    selected?: boolean
    disabled?: boolean
    closable?: boolean
    size?: ChipSize
    /**
     * 视觉风格：
     * - soft：默认“纸张感”浅底（用于筛选项/标签）
     * - outline：描边选项（用于规格/尺码等强选择场景）
     */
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
  /**
   * 非 closable 模式下点击触发（通常用于“选中/取消选中”）
   */
  (e: 'click'): void
  /**
   * closable 模式下点击触发（通常用于“移除”）
   */
  (e: 'close'): void
}>()

const upSize = computed(() => (props.size === 'sm' ? 'mini' : 'medium'))
const variant = computed(() => props.variant)

const bgColor = computed(() => {
  if (variant.value === 'outline') return props.selected ? '#000000' : '#ffffff'
  // soft：默认浅灰底，选中为淡米色（与当前项目的“纸张感”一致）
  return props.selected ? '#f5f0eb' : '#f9f9f9'
})

const textColor = computed(() => {
  if (variant.value === 'outline') return props.selected ? '#ffffff' : '#6b7280'
  return '#1f2937' // gray-800
})

const borderColor = computed(() => {
  if (variant.value === 'outline') return props.selected ? '#000000' : '#e5e7eb'
  return 'transparent'
})

const textSize = computed(() => '22rpx')
const padding = computed(() => {
  if (variant.value === 'outline') {
    // 尺码/规格类选项需要更“有分量”的点击面（更贴近原 size-btn 的节奏）
    return props.size === 'sm' ? '12rpx 20rpx' : '16rpx 32rpx'
  }
  return props.size === 'sm' ? '10rpx 16rpx' : '12rpx 24rpx'
})

const borderRadius = computed(() => {
  // outline 走“圆角矩形”，soft 走“胶囊”，两者语义更清晰（KISS）
  return variant.value === 'outline' ? '12rpx' : '999rpx'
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

/* up-tag 内部元素使用 deep 选择器补充 :active 手感（不改第三方源码，OCP） */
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
