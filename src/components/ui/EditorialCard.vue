<template>
  <view v-if="editorial" class="editorial-section">
    <view class="content-box group">
      <BasePressable class="card" :pressed-scale="1" @click="$emit('click', editorial)">
        <BaseImage :src="editorial.coverPic" mode="aspectFill" radius-preset="card" class="img-container">
          <view class="overlay"></view>
        </BaseImage>

        <view class="text-group">
          <text class="card-title">{{ displayTitle }}</text>
          <text class="card-desc">{{ editorial.subTitle }}</text>
        </view>
      </BasePressable>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import type { HomeEditorialModel } from '@/api/home.mapper'

const props = defineProps<{
  editorial?: HomeEditorialModel
}>()

defineEmits(['click'])

const displayTitle = computed(() => {
  if (!props.editorial) return ''
  if (props.editorial.seriesName && props.editorial.volumeNo) {
    return `${props.editorial.seriesName} 第${props.editorial.volumeNo}期`
  }
  return props.editorial.title
})
</script>

<style lang="scss" scoped>
.editorial-section {
  padding: 20px 0 12px;
  width: 100%;
  background-color: $app-surface;
  border-top: 1px solid $theme-gray-50;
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
  margin-bottom: 18px;
  transition: transform 0.7s ease;
}

.card.base-pressable--pressed .img-container {
  transform: scale(1.05);
}

.overlay {
  position: absolute;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.02);
  transition: background-color 0.3s;
}

.text-group {
  padding: 0 4px;
}

.card-title {
  display: -webkit-box;
  font-family: $theme-font-sans;
  font-size: 18px;
  font-weight: bold;
  line-height: 1.35;
  color: $theme-gray-900;
  margin-bottom: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.card-desc {
  display: block;
  font-family: $theme-font-sans;
  font-size: 12px;
  color: $theme-gray-500;
  line-height: 1.75;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
</style>
