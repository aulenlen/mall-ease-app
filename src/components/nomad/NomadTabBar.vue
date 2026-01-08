<template>
  <view v-if="visible" class="nomad-tabbar">
    <view 
      v-for="tab in tabs" 
      :key="tab.id"
      class="tab-item"
      :class="{ active: current === tab.id }"
      @click="handleSwitch(tab.id)"
    >
      <view class="icon-wrapper">
        <NomadIcon 
          :name="tab.icon" 
          :size="26" 
          :strokeWidth="current === tab.id ? 2 : 1.5"
          :color="current === tab.id ? '#000000' : '#d1d5db'"
        />
        <view v-if="tab.id === 'Cart' && cartCount > 0" class="badge">
          <text class="badge-text">{{ cartCount }}</text>
        </view>
      </view>
      
      <!-- Indicator Dot -->
      <view class="indicator" :class="{ show: current === tab.id }"></view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import NomadIcon from './NomadIcon.vue';

interface TabItem {
  id: string;
  label: string;
  icon: string;
}

const props = defineProps({
  current: {
    type: String,
    default: 'Home'
  },
  cartCount: {
    type: Number,
    default: 0
  },
  visible: {
    type: Boolean,
    default: true
  }
});

const emit = defineEmits(['change']);

const tabs: TabItem[] = [
  { id: 'Home', label: '首页', icon: 'home' },
  { id: 'Category', label: '分类', icon: 'layout-grid' },
  { id: 'Cart', label: '购物车', icon: 'shopping-bag' },
  { id: 'Account', label: '我的', icon: 'user' }
];

const handleSwitch = (id: string) => {
  emit('change', id);
};
</script>

<style lang="scss" scoped>
.nomad-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 80px; /* Taller for aesthetics */
  background-color: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(0,0,0,0.05);
  display: flex;
  justify-content: space-around;
  align-items: flex-end; /* Align to bottom */
  padding-bottom: 30px; /* Safe Area approximation */
  padding-top: 10px;
  z-index: 99;
  transition: transform 0.3s ease;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  transition: transform 0.2s;

  &.active {
    transform: scale(1.05);
  }
}

.icon-wrapper {
  position: relative;
  padding: 4px;
}

.badge {
  position: absolute;
  top: -2px;
  right: -6px;
  background-color: #ef4444; /* red-500 */
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #ffffff;
  
  .badge-text {
    color: white;
    font-size: 9px;
    font-weight: bold;
    line-height: 1;
  }
}

.indicator {
  width: 5px;
  height: 5px;
  background-color: $nomad-black;
  border-radius: 50%;
  opacity: 0;
  transform: translateY(4px);
  transition: all 0.3s ease;

  &.show {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
