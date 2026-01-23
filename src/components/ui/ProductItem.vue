<template>
  <BasePressable class="product-item" @click="$emit('click', product)">
    <view class="img-box">
      <image 
        :src="product.pic" 
        mode="aspectFill" 
        class="prod-img"
      />
    </view>
    
    <view class="info-row">
      <view class="left-info">
        <text class="prod-name">{{ product.name }}</text>
        <text class="category-label">{{ product.brandName || '精选' }}</text>
      </view>
      <text class="prod-price">¥{{ product.minPrice }}</text>
    </view>
  </BasePressable>
</template>

<script setup lang="ts">
import type { HomeRecommendVO } from '@/api/home.types';
import BasePressable from '@/components/base/BasePressable.vue';

defineProps({
  product: {
    type: Object as () => HomeRecommendVO,
    required: true
  }
});

defineEmits(['click'])
</script>

<style lang="scss" scoped>
.product-item {
  width: 100%;
  margin-bottom: 24px;
  background-color: transparent;
}

.img-box {
  width: 100%;
  /* Aspect Ratio 1:1.2 roughly */
  height: 200px; 
  background-color: $theme-gray-50;
  position: relative;
  overflow: hidden;
  margin-bottom: 12px;
}

.prod-img {
  width: 100%;
  height: 100%;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0 4px;
}

.left-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0; /* Allow text truncation */
}

.prod-name {
  font-size: 14px;
  font-weight: 600;
  color: $theme-gray-900;
  line-height: 1.4;
  margin-bottom: 4px;
  
  /* Truncate 1 line */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.category-label {
  font-size: 12px;
  color: $theme-gray-400;
}

.prod-price {
  font-family: $theme-font-serif;
  font-size: 14px;
  font-weight: 500;
  color: $theme-black;
  flex-shrink: 0;
  margin-left: 8px;
}
</style>
