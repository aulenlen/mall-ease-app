<template>
  <view
    class="app-header"
    :class="{
      'glass-effect': isScrolled,
      'dark-mode': !isScrolled && darkMode,
      'solid-mode': solid
    }"
  >
    <view class="header-row">
      <!-- Left: Title or Back Button -->
      <view class="header-left">
        <view v-if="leftButton" class="back-btn" @click="$emit('back')">
          <slot name="left">
            <view class="back-wrapper">
              <AppIcon name="arrow-left" :size="20" :color="iconColor" />
              <text class="back-text" :style="{ color: iconColor }">BACK</text>
            </view>
          </slot>
        </view>
        <text v-else class="page-title" :style="{ color: iconColor }">
          {{ title }}
        </text>
      </view>

      <!-- Middle: Search Pill (tap to open SearchView overlay) -->
      <view v-if="showSearch" class="header-search" @click="$emit('searchClick')">
        <view class="search-pill">
          <AppIcon name="search" :size="18" :color="searchIconColor" />
          <text class="search-placeholder">搜索商品、品牌</text>
        </view>
      </view>

      <!-- Right: Actions -->
      <view class="header-right">
        <view class="icon-btn cart-btn" @click="$emit('cartClick')">
          <AppIcon name="shopping-bag" :size="22" :color="iconColor" />
          <view v-if="cartCount > 0" class="badge" :class="{ 'badge-light': !isScrolled && darkMode }">
            <text class="badge-text">{{ cartCount }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppIcon from './AppIcon.vue';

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
    default: true  // 首页默认深色模式（白色图标）
  },
  solid: {
    type: Boolean,
    default: false
  }
});

defineEmits(['cartClick', 'back', 'searchClick']);

// 计算图标颜色
const iconColor = computed(() => {
  if (props.isScrolled || props.solid) return '#1a1a1a';
  return props.darkMode ? '#ffffff' : '#1a1a1a';
});

// 搜索胶囊更像“输入提示”，颜色不要跟功能图标完全一致
const searchIconColor = computed(() => {
  if (props.isScrolled || props.solid) return '#9ca3af'; // gray-400
  return props.darkMode ? 'rgba(255,255,255,0.9)' : '#9ca3af';
});
</script>

<style lang="scss" scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: $app-z-chrome;
  box-sizing: border-box;
  /* 安全区只负责“顶端让位”，内容行高度统一用全局变量 */
  height: var(--app-header-height);
  /* 将“额外呼吸间距”均分到上下，避免视觉上上方更空、下方更挤 */
  padding-top: calc(var(--app-safe-top) + (var(--app-top-gap) / 2));
  padding-bottom: calc(var(--app-top-gap) / 2);
  padding-left: 16px;
  padding-right: 16px;
  background-color: transparent;
  transition: background-color $app-motion-base ease, border-color $app-motion-base ease;

  &.glass-effect {
    @include app-glass-surface(0.95, 10px);
    border-bottom: 1px solid $app-border-subtle;
  }

  &.solid-mode {
    background-color: $app-surface;
    // border-bottom: 1px solid rgba(0,0,0,0.05); // optional border
  }
}

.header-row {
  height: var(--app-header-row-height);
  display: flex;
  align-items: center;
  gap: 12px;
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

.back-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
}

.back-text {
  font-size: 12px;
  font-weight: bold;
  color: $theme-black;
}

.header-search {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
}

.search-pill {
  width: 100%;
  height: 36px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border-radius: 9999px;
  /* 与搜索页保持一致：只用底色，不要边框 */
  background-color: #f5f5f5;
  transition: background-color $app-motion-fast ease, transform $app-motion-fast ease;
}

.search-pill:active {
  background-color: $theme-gray-100;
  transform: scale(0.99);
}

.search-placeholder {
  font-size: 13px;
  color: $theme-gray-500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-header.dark-mode:not(.glass-effect):not(.solid-mode) {
  .search-pill {
    background-color: rgba(255, 255, 255, 0.16);
  }

  .search-placeholder {
    color: rgba(255, 255, 255, 0.85);
  }
}

.header-right {
  display: flex;
  align-items: center;
}

.icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--app-header-row-height);
  height: var(--app-header-row-height);
  border-radius: 9999px;
}

.icon-btn:active {
  background-color: rgba(0, 0, 0, 0.04);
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
