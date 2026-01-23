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
// BaseActionBar（底部操作条）

withDefaults(
  defineProps<{
    fixed?: boolean
    zIndex?: number
    mode?: 'solid' | 'glass'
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
