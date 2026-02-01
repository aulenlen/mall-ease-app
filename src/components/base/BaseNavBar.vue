<template>
  <view class="base-nav-bar" :class="{ 'is-fixed': fixed }" :style="rootStyle">
    <view class="base-nav-bar__side base-nav-bar__left">
      <slot name="left">
        <BaseIconButton
          size="72rpx"
          radius="var(--app-radius-pill)"
          bg-color="transparent"
          active-bg-color="var(--app-press-bg-strong)"
          :pressed-scale="0.96"
          @click="emit('back')"
        >
          <AppIcon name="arrow-left" :size="18" color="#111827" />
        </BaseIconButton>
      </slot>
    </view>

    <view class="base-nav-bar__title">
      <slot>{{ title }}</slot>
    </view>

    <view class="base-nav-bar__side base-nav-bar__right">
      <slot name="right" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { UI_Z_INDEX } from '@/utils/ui'

const props = withDefaults(
  defineProps<{
    title?: string
    fixed?: boolean
    zIndex?: number
    background?: string
    border?: boolean
  }>(),
  {
    title: '',
    fixed: false,
    zIndex: UI_Z_INDEX.Chrome,
    background: 'var(--app-surface, #ffffff)',
    border: true
  }
)

const emit = defineEmits<{
  (e: 'back'): void
}>()

const rootStyle = computed<Record<string, string>>(() => ({
  zIndex: String(props.zIndex),
  background: props.background,
  borderBottom: props.border ? '1rpx solid rgba(0, 0, 0, 0.04)' : 'none'
}))
</script>

<style lang="scss" scoped>
.base-nav-bar {
  padding-top: var(--app-safe-top);
  padding-left: 24rpx;
  padding-right: 24rpx;
  height: var(--app-header-height);
  display: flex;
  align-items: center;
  box-sizing: border-box;
}

.base-nav-bar.is-fixed {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}

.base-nav-bar__side {
  width: 88rpx;
  display: flex;
  align-items: center;
}

.base-nav-bar__left {
  justify-content: flex-start;
}

.base-nav-bar__right {
  justify-content: flex-end;
}

.base-nav-bar__title {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-900;
}
</style>

