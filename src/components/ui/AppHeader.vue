<template>
  <view
    class="app-header"
    :class="{
      'glass-effect': isScrolled,
      'dark-mode': !isScrolled && darkMode,
      'solid-mode': solid,
      'is-collapsed': collapsed
    }"
  >
    <view class="header-row" :class="{ 'is-search-focused': isSearchFocused }">
      <!-- Left: Title or Back Button -->
      <view v-if="!isSearchFocused" class="header-left">
        <BaseIconButton
          v-if="leftButton"
          class="back-btn"
          size="var(--app-header-row-height)"
          radius="var(--app-radius-pill)"
          bg-color="transparent"
          active-bg-color="var(--app-press-bg)"
          @click="emit('back')"
        >
          <slot name="left">
            <AppIcon name="arrow-left" :size="22" :color="iconColor" />
          </slot>
        </BaseIconButton>
        <text v-else class="page-title" :style="{ color: iconColor }">
          {{ title }}
        </text>
      </view>

      <!-- Middle: Search Pill (tap to open SearchView overlay) -->
      <view v-if="showSearch" class="header-search">
        <BaseSearchPill
          class="header-search-pill"
          :tone="searchTone"
          placeholder="搜索商品、品牌"
          @click="emit('searchClick')"
        />
      </view>
      
      <view v-else class="header-spacer" />

      <!-- Right: Actions -->
      <view v-if="!isSearchFocused" class="header-right">
        <BaseIconButton
          class="cart-btn"
          size="var(--app-header-row-height)"
          radius="var(--app-radius-pill)"
          bg-color="transparent"
          active-bg-color="var(--app-press-bg)"
          @click="emit('cartClick')"
        >
          <AppIcon name="shopping-bag" :size="22" :color="iconColor" />
          <view v-if="cartCount > 0" class="badge" :class="{ 'badge-light': !isScrolled && darkMode }">
            <text class="badge-text">{{ cartCount }}</text>
          </view>
        </BaseIconButton>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppIcon from './AppIcon.vue';
import BaseSearchPill from '@/components/base/BaseSearchPill.vue';
import BaseIconButton from '@/components/base/BaseIconButton.vue';

const props = defineProps({
  title: {
    type: String,
    default: 'MALL-EASE'
  },
  cartCount: {
    type: Number,
    default: 0
  },
  leftButton: {
    type: Boolean,
    default: false
  },
  showSearch: {
    type: Boolean,
    default: true
  },
  isScrolled: {
    type: Boolean,
    default: false
  },
  darkMode: {
    type: Boolean,
    default: true
  },
  solid: {
    type: Boolean,
    default: false
  },
  collapsed: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits<{
  (e: 'cartClick'): void
  (e: 'back'): void
  (e: 'searchClick'): void
}>()

const isSearchFocused = computed(() => props.showSearch && !props.leftButton)

const iconColor = computed(() => {
  if (props.isScrolled || props.solid) return '#1a1a1a';
  return props.darkMode ? '#ffffff' : '#1a1a1a';
});

const searchTone = computed(() => {
  if (props.isScrolled || props.solid) return 'light'
  return props.darkMode ? 'dark' : 'light'
})

</script>

<style lang="scss" scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: $app-z-chrome;
  box-sizing: border-box;
  overflow: hidden;
  /* 安全区只负责“顶端让位”，内容行高度统一用全局变量 */
  height: var(--app-header-height);
  /* 将“额外呼吸间距”均分到上下，避免视觉上上方更空、下方更挤 */
  padding-top: calc(var(--app-safe-top) + (var(--app-top-gap) / 2));
  padding-bottom: calc(var(--app-top-gap) / 2);
  /* 横向也纳入 safe-area，避免某些机型/壳浏览器右侧"看起来更贴边" */
  padding-left: calc(16px + var(--app-safe-left));
  padding-right: calc(16px + var(--app-safe-right));
  /*
    让左右"视觉留白"一致：对刘海/圆角导致的左右不对称，取两侧 safe-area 的最大值作为统一水平安全边距。
    - 支持 max() 的浏览器会走下面两行（H5 Safari/Chrome 现代版本均支持）
    - 不支持 max() 的环境会忽略下面两行，回退到上一组 left/right（保证不影响 safe-area 正确性）
  */
  padding-left: calc(16px + max(var(--app-safe-left), var(--app-safe-right)));
  padding-right: calc(16px + max(var(--app-safe-left), var(--app-safe-right)));
  background-color: transparent;
  transition:
    background-color $app-motion-base ease,
    border-color $app-motion-base ease,
    height $app-motion-base ease,
    padding-top $app-motion-base ease,
    padding-bottom $app-motion-base ease;

  &.glass-effect {
    @include app-glass-surface(0.95, 10px);
    border-bottom: 1px solid $app-border-subtle;
  }

  &.solid-mode {
    background-color: $app-surface;
    // border-bottom: 1px solid rgba(0,0,0,0.05); // optional border
  }

  &.is-collapsed {
    /* 折叠到状态栏高度：保留 safe-top 背景，隐藏内容行 */
    height: var(--app-safe-top);
    padding-top: var(--app-safe-top);
    padding-bottom: 0;
  }
}

.header-row {
  height: var(--app-header-row-height);
  display: flex;
  align-items: center;
  gap: 12px;
  transition: transform $app-motion-base ease, opacity $app-motion-fast ease;
  will-change: transform, opacity;
}

.app-header.is-collapsed .header-row {
  opacity: 0;
  transform: translateY(-8px);
  pointer-events: none;
}

.header-row.is-search-focused {
  /* 搜索优先态：额外留出一点“呼吸感”，避免右侧视觉贴边 */
  padding-left: 8px;
  padding-right: 8px;
}

.header-left {
  flex: 0 1 auto;
  display: flex;
  align-items: center;
  min-width: 0;
  max-width: 34vw;
}

.page-title {
  font-family: $theme-font-serif;
  font-size: 16px;
  font-weight: bold;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: $theme-black;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-search {
  flex: 1;
  min-width: 0;
}

.header-spacer {
  flex: 1;
}

.header-search-pill {
  width: 100%;
}

.header-right {
  display: flex;
  align-items: center;
}

.cart-btn {
  position: relative;
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background-color: $theme-black;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid $theme-white;

  .badge-text {
    color: $theme-white;
    font-size: 8px;
    font-weight: bold;
    line-height: 1;
  }

  &.badge-light {
    background-color: $theme-white;
    border-color: transparent;

    .badge-text {
      color: $theme-black;
    }
  }
}
</style>
