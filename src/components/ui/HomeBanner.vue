<template>
  <view class="home-banner-container">
    <swiper
      class="swiper-box"
      circular
      autoplay
      :interval="5000"
      :duration="1000"
      @change="onChange"
    >
      <swiper-item v-for="(item, index) in banners" :key="item.id">
        <view class="swiper-item" @click="handleBannerClick(item)">
          <BaseImage :src="item.pic" mode="aspectFill" radius-preset="none" filter="brightness(0.9)" class="banner-img" />
          <view class="gradient-overlay"></view>

          <view class="content-wrapper">
            <view v-if="getBannerDisplay(item, index).tag" class="tag-box">
              <text class="tag-text">{{ getBannerDisplay(item, index).tag }}</text>
            </view>
            <view v-if="getBannerDisplay(item, index).title" class="title-box">
              <text class="main-title">{{ getBannerDisplay(item, index).title }}</text>
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <view class="pagination-bar">
      <view class="progress-track">
        <view class="progress-fill" :style="{ width: `${((current + 1) / bannerCount) * 100}%` }"></view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import BaseImage from '@/components/base/BaseImage.vue'
import { canOpenHomeBannerStory, toHomeBannerDisplayModel } from '@/api/banner.mapper'
import type { HomeBannerModel } from '@/api/home.mapper'

const props = defineProps({
  banners: {
    type: Array as () => HomeBannerModel[],
    default: () => []
  }
})

const emit = defineEmits<{
  (e: 'open', banner: HomeBannerModel): void
}>()

const current = ref(0)
const bannerCount = computed(() => Math.max(props.banners.length, 1))

const onChange = (e: any) => {
  current.value = e.detail.current
}

const getBannerDisplay = (item: HomeBannerModel, index: number) => toHomeBannerDisplayModel(item, index)

const handleBannerClick = (item: HomeBannerModel) => {
  if (!canOpenHomeBannerStory(item)) return
  emit('open', item)
}
</script>

<style lang="scss" scoped>
.home-banner-container {
  position: relative;
  width: 100%;
  height: 350px;
  background-color: $theme-gray-100;
  overflow: hidden;
}

.swiper-box {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.swiper-item {
  position: relative;
  width: 100%;
  height: 100%;
}

.banner-img {
  width: 100%;
  height: 100%;
}

.gradient-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.1) 0%, transparent 30%, transparent 50%, rgba(0, 0, 0, 0.5) 100%);
}

.content-wrapper {
  position: absolute;
  bottom: 32px;
  left: 24px;
  right: 24px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.tag-box {
  margin-bottom: 12px;
  border-left: 2px solid rgba(255, 255, 255, 0.8);
  padding-left: 8px;
}

.tag-text {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: rgba(255, 255, 255, 0.9);
}

.title-box {
  margin-bottom: 20px;
}

.main-title {
  font-family: $theme-font-serif;
  font-size: 28px;
  color: #fff;
  line-height: 1.2;
  letter-spacing: 0.05em;
}

.pagination-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 3px;
  z-index: 10;
}

.progress-track {
  width: 100%;
  height: 100%;
  background-color: rgba(255, 255, 255, 0.2);
}

.progress-fill {
  height: 100%;
  background-color: $app-surface;
  transition: width 0.3s ease;
}
</style>
