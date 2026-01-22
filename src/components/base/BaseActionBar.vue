<template>
  <view
    class="base-action-bar"
    :class="[`is-${mode}`, `is-${density}`, { 'is-fixed': fixed }]"
    :style="{ zIndex: String(zIndex) }"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
/**
 * BaseActionBar（底部操作条）
 *
 * 设计目标：
 * - 统一底部操作区的安全区/间距/背景/分割线（DRY）
 * - 业务只关心“放什么按钮”，不关心不同端的 safe-area 细节（SRP / DIP）
 */

withDefaults(
  defineProps<{
    /** 是否固定在底部（部分页面在 flex 布局底部即可，不需要 fixed） */
    fixed?: boolean
    /** 外层层级控制（少数 Overlay 场景需要提高层级） */
    zIndex?: number
    /** 背景风格 */
    mode?: 'solid' | 'glass'
    /** 密度：用于在不牺牲 safe-area 的前提下，微调操作条“肉眼高度” */
    density?: 'regular' | 'compact'
  }>(),
  {
    fixed: false,
    zIndex: 100,
    mode: 'solid',
    density: 'regular'
  }
)
</script>

<style lang="scss" scoped>
.base-action-bar {
  box-sizing: border-box;
  background: $app-surface;
  border-top: 1rpx solid $theme-gray-100;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + var(--app-safe-bottom) + var(--app-bottom-gap));
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.base-action-bar.is-compact {
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + var(--app-safe-bottom) + (var(--app-bottom-gap) / 2));
  gap: 16rpx;
}

.base-action-bar.is-glass {
  @include app-glass-surface(0.95, 10px);
  border-top: 1px solid $app-border-subtle;
}

.base-action-bar.is-fixed {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
}
</style>
