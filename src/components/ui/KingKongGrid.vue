<template>
  <view class="king-kong-area">
    <view class="grid-container">
      <BasePressable
        v-for="item in categories" 
        :key="item.id"
        class="grid-item"
        :pressed-scale="0.98"
        @click="$emit('click', item)"
      >
        <BaseIconButton
          class="icon-box"
          size="48px"
          radius="12px"
          bg-color="transparent"
          active-bg-color="var(--app-press-bg)"
          :pressed-scale="1"
        >
          <IconifyIcon :icon="item.icon" :size="28" color="#1a1a1a" />
        </BaseIconButton>
        <text class="grid-text">{{ item.name }}</text>
      </BasePressable>
    </view>
  </view>
</template>

<script setup lang="ts">
import type { HomeCategoryModel } from '@/api/home.mapper';
import { IconifyIcon } from '@/components/common';
import BaseIconButton from '@/components/base/BaseIconButton.vue';
import BasePressable from '@/components/base/BasePressable.vue';

defineProps({
  categories: {
    type: Array as () => HomeCategoryModel[],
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
  margin-bottom: 8px;
}

.grid-text {
  font-size: 11px;
  color: $theme-gray-800;
  font-weight: 500;
  letter-spacing: 0.05em;
  text-align: center;
}
</style>
