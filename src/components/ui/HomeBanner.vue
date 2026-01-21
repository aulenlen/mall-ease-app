<template>
  <view class="home-banner-container" :style="{ paddingTop: safeAreaTop + 'px' }">
    <swiper
      class="swiper-box"
      circular
      autoplay
      :interval="5000"
      :duration="1000"
      @change="onChange"
    >
      <swiper-item v-for="(item, index) in banners" :key="item.id">
        <view class="swiper-item">
          <!-- Image -->
          <image
            :src="item.pic"
            mode="aspectFill"
            class="banner-img"
          />
          <!-- Gradient Overlay -->
          <view class="gradient-overlay"></view>

          <!-- Content -->
          <view class="content-wrapper">
            <view class="tag-box">
               <text class="tag-text">NEW ARRIVAL</text>
            </view>
            <view class="title-box">
              <text class="main-title">静谧暖阳</text>
            </view>
            <button class="cta-btn" hover-class="cta-btn-hover">
              <text class="btn-text">EXPLORE</text>
            </button>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <!-- Progress Indicator -->
    <view class="pagination-bar">
      <view class="progress-track">
        <view
          class="progress-fill"
          :style="{ width: ((current + 1) / banners.length * 100) + '%' }"
        ></view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { HomeBannerVO } from '@/api/home.types';

defineProps({
  banners: {
    type: Array as () => HomeBannerVO[],
    default: () => []
  }
});

// 获取安全区域高度 (状态栏 + 导航栏)
const sysInfo = uni.getSystemInfoSync();
const statusBarHeight = sysInfo.statusBarHeight || 0;
const safeAreaTop = statusBarHeight + 44; // 状态栏 + Header 高度

const current = ref(0);

const onChange = (e: any) => {
  current.value = e.detail.current;
};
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
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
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
  filter: brightness(0.9);
}

.gradient-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    to bottom,
    rgba(0,0,0,0.1) 0%,
    transparent 30%,
    transparent 50%,
    rgba(0,0,0,0.5) 100%
  );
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
  text-transform: uppercase;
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

.cta-btn {
  background-color: $app-surface;
  color: #000;
  border-radius: 0;
  padding: 12px 24px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;

  &::after {
    border: none;
  }
}

.cta-btn-hover {
  background-color: $theme-black;
  color: #fff;
}

.btn-text {
  font-size: 11px;
  font-weight: bold;
  letter-spacing: 0.15em;
}

/* Progress Bar (参考设计稿样式) */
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
