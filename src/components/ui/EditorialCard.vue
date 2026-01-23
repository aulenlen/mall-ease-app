<template>
  <view class="editorial-section" v-if="editorial">
    <view class="header-center">
      <text class="eyebrow">Journal</text>
      <text class="title">Art of Life</text>
    </view>
    
    <view class="content-box group">
        <BasePressable class="card" :pressed-scale="1" @click="$emit('click', editorial)">
            <!-- Image Area -->
            <view class="img-container">
                <image 
                :src="editorial.coverPic" 
                mode="aspectFill" 
                class="card-img" 
                />
                <view class="overlay"></view>
            </view>
            
            <!-- Content -->
            <view class="text-group">
                <text class="card-title">{{ displayTitle }}</text>
                <text class="card-desc">{{ editorial.subTitle }}</text>
                <view class="read-more">
                    <text class="read-text">Read Story</text>
                </view>
            </view>
        </BasePressable>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { HomeEditorialVO } from '@/api/home.types';
import BasePressable from '@/components/base/BasePressable.vue';

const props = defineProps<{
  editorial?: HomeEditorialVO
}>();

defineEmits(['click']);

// 显示标题：系列名 + 期号 或 title
const displayTitle = computed(() => {
  if (!props.editorial) return '';
  if (props.editorial.seriesName && props.editorial.volumeNo) {
    return `${props.editorial.seriesName} Vol.${props.editorial.volumeNo}`;
  }
  return props.editorial.title;
});
</script>

<style lang="scss" scoped>
.editorial-section {
    padding: 32px 0;
    width: 100%;
    background-color: $app-surface;
    border-top: 1px solid $theme-gray-50;
}

.header-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 40px;
    padding: 0 24px;
    text-align: center;
}

.eyebrow {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.4em;
    color: $theme-gray-500;
    margin-bottom: 12px;
}

.title {
    font-family: $theme-font-serif;
    font-size: 30px;
    font-style: italic;
    color: #000;
}

.content-box {
    padding: 0 20px;
}

.card {
    cursor: pointer;
}

.img-container {
    width: 100%;
    position: relative;
    height: 220px; 
    background-color: $theme-gray-100;
    margin-bottom: 24px;
    overflow: hidden;
}

.card-img {
    width: 100%;
    height: 100%;
    transition: transform 0.7s ease;
}

/* Hover effect usually not applicable on touch, but good for structure */
.card.base-pressable--pressed .card-img {
    transform: scale(1.05);
}

.overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0,0,0,0.02);
    transition: background-color 0.3s;
}

.text-group {
    text-align: center;
    padding: 0 16px;
}

.card-title {
    display: block;
    font-family: $theme-font-serif;
    font-size: 18px;
    font-weight: bold;
    letter-spacing: 0.05em;
    color: $theme-gray-900;
    margin-bottom: 12px;
}

.card-desc {
    display: block;
    font-family: $theme-font-sans;
    font-size: 12px;
    color: $theme-gray-500;
    line-height: 1.8;
    margin-bottom: 20px;
    
    /* Line Clamp 2 */
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    max-width: 90%;
    margin-left: auto;
    margin-right: auto;
}

.read-more {
    display: inline-block;
    border-bottom: 1px solid #000;
    padding-bottom: 2px;
}

.read-text {
    font-size: 10px;
    font-weight: bold;
    letter-spacing: 0.2em;
    text-transform: uppercase;
}
</style>
