<template>
  <view
    class="base-action-bar"
    :class="[`is-${mode}`, `is-${density}`, { 'is-fixed': fixed }]"
    :style="rootStyle"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed, toRefs } from 'vue'
import { UI_Z_INDEX } from '@/utils/ui'

// BaseActionBar（底部操作条）
const props = withDefaults(
  defineProps<{
    fixed?: boolean
    fixedBottom?: string
    safeBottom?: boolean
    zIndex?: number
    mode?: 'solid' | 'glass'
    density?: 'regular' | 'compact'
  }>(),
  {
    fixed: false,
    fixedBottom: '0px',
    safeBottom: true,
    zIndex: UI_Z_INDEX.Overlay,
    mode: 'solid',
    density: 'regular'
  }
)

const { fixed, mode, density } = toRefs(props)

const rootStyle = computed<Record<string, string>>(() => ({
  zIndex: String(props.zIndex),
  '--base-actionbar-safe-bottom': props.safeBottom ? 'var(--app-safe-bottom)' : '0px',
  '--base-actionbar-fixed-bottom': props.fixedBottom || '0px'
}))
</script>

<style lang="scss" scoped>
.base-action-bar {
  box-sizing: border-box;
  background: $app-surface;
  border-top: 1rpx solid $theme-gray-100;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + var(--base-actionbar-safe-bottom) + var(--app-bottom-gap));
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.base-action-bar.is-compact {
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + var(--base-actionbar-safe-bottom) + (var(--app-bottom-gap) / 2));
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
  bottom: var(--base-actionbar-fixed-bottom, 0px);
}
</style>
