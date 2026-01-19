<template>
  <view
    class="base-chip"
    :class="[
      `base-chip--${size}`,
      { 'is-selected': selected, 'is-disabled': disabled, 'is-closable': closable }
    ]"
    @click="handleClick"
  >
    <view class="base-chip__content">
      <text class="base-chip__text">
        <slot />
      </text>
      <view v-if="$slots.suffix" class="base-chip__suffix">
        <slot name="suffix" />
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
/**
 * BaseChip（基础胶囊）
 *
 * 设计目标：
 * - 仅负责“展示 + 交互”这件事（SRP）
 * - 业务侧决定点击语义：选中（click）或移除（close）
 * - 不内置黑底风格，避免在不同页面显得突兀（KISS）
 */

type ChipSize = 'sm' | 'md'

const props = withDefaults(
  defineProps<{
    selected?: boolean
    disabled?: boolean
    closable?: boolean
    size?: ChipSize
  }>(),
  {
    selected: false,
    disabled: false,
    closable: false,
    size: 'md'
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
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999rpx;
  border: 0;
  background: $theme-surface-100;
  color: $theme-gray-800;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;

  &:active {
    background: $theme-gray-100;
  }

  &.is-selected {
    background: $theme-accent-100;
  }

  &.is-disabled {
    opacity: 0.5;
  }
}

.base-chip--sm {
  padding: 10rpx 16rpx;
  font-size: 22rpx;
  line-height: 1;
}

.base-chip--md {
  padding: 12rpx 24rpx;
  font-size: 22rpx;
  line-height: 1;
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
}

.base-chip__suffix {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
