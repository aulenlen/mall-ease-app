<template>
  <view class="king-kong-area">
    <view class="grid-container">
      <view 
        v-for="item in categories" 
        :key="item.id"
        class="grid-item"
        @click="$emit('click', item)"
      >
        <view class="icon-box">
           <IconifyIcon :icon="item.icon" :size="28" color="#1a1a1a" />
        </view>
        <text class="grid-text">{{ item.name }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { HomeCategoryVO } from '@/api/home.types';
import { IconifyIcon } from '@/components/common';

defineProps({
  categories: {
    type: Array as () => HomeCategoryVO[],
    default: () => []
  }
});

defineEmits(['click']);
</script>

<style lang="scss" scoped>
.king-kong-area {
  padding: 20px;
}

.grid-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}

.grid-item {
  width: 19%; /* 5 in a row */
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 24px;
}

.icon-box {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
  transition: transform 0.2s ease;
  
  &:active {
    transform: scale(0.95);
  }
}

.grid-text {
  font-size: 11px;
  color: $nomad-gray-800;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-align: center;
}
</style>
