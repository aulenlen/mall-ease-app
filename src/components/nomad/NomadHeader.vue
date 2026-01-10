<template>
  <view
    class="nomad-header"
    :class="{
      'glass-effect': isScrolled,
      'dark-mode': !isScrolled && darkMode,
      'solid-mode': solid
    }"
  >
    <!-- Left: Title or Back Button -->
    <view class="header-left">
      <view v-if="leftButton" class="back-btn" @click="$emit('back')">
        <slot name="left">
           <view class="back-wrapper">
              <NomadIcon name="arrow-left" :size="20" :color="iconColor" />
              <text class="back-text" :style="{ color: iconColor }">BACK</text>
           </view>
        </slot>
      </view>
      <text v-else class="page-title" :style="{ color: iconColor }">
        {{ title }}
      </text>
    </view>

    <!-- Right: Actions -->
    <view class="header-right">
      <!-- Search (Collapsed) -->
      <view v-if="showSearch" class="action-btn" @click="$emit('searchClick')">
        <NomadIcon name="search" :size="22" :color="iconColor" />
      </view>

      <!-- Cart -->
      <view class="action-btn cart-btn" @click="$emit('cartClick')">
        <NomadIcon name="shopping-bag" :size="22" :color="iconColor" />
        <view v-if="cartCount > 0" class="badge" :class="{ 'badge-light': !isScrolled && darkMode }">
          <text class="badge-text">{{ cartCount }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import NomadIcon from './NomadIcon.vue';

const props = defineProps({
  title: {
    type: String,
    default: 'NOMAD.'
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
</script>

<style lang="scss" scoped>
.nomad-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 99;
  /* --- 🔧 顶部距离调整 (MANUAL ADJUSTMENT) 🔧 --- */
  $header-top-spacing: 20px; 

  height: calc(25px + $header-top-spacing);
  padding-top: $header-top-spacing;
  
  /* PWA环境安全区域 (可选，如果不需要可以注释掉) */
  @supports (padding-top: env(safe-area-inset-top)) {
    // height: calc(44px + env(safe-area-inset-top));
    // padding-top: env(safe-area-inset-top);
  }

  padding-left: 20px;
  padding-right: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: transparent;
  transition: all 0.3s ease;

  &.glass-effect {
    @include glass-effect;
    border-bottom: 1px solid rgba(0,0,0,0.05);
  }

  &.solid-mode {
    background-color: #ffffff;
    // border-bottom: 1px solid rgba(0,0,0,0.05); // optional border
  }
}

.header-left {
  flex: 1;
  display: flex;
  align-items: center;
}

.page-title {
  font-family: $nomad-font-serif;
  font-size: 20px;
  font-weight: bold;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: $nomad-black;
}

.back-wrapper {
  display: flex;
  align-items: center;
  gap: 4px;
}

.back-text {
  font-size: 12px;
  font-weight: bold;
  color: $nomad-black;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  // 增大点击热区 (hit area) 以提升用户体验
  padding: 16px;
  margin: -12px; // 负边距补偿，保持视觉位置不变
  // 确保点击区域可见（调试用，生产环境注释掉）
  // background: rgba(255,0,0,0.1);
}

.cart-btn {
  position: relative;
}

.badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background-color: $nomad-black;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid $nomad-white;

  .badge-text {
    color: $nomad-white;
    font-size: 8px;
    font-weight: bold;
    line-height: 1;
  }

  &.badge-light {
    background-color: $nomad-white;
    border-color: transparent;

    .badge-text {
      color: $nomad-black;
    }
  }
}
</style>
