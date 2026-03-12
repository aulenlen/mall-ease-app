<template>
  <view class="flash-sale-section">
    <view class="section-header">
      <view class="header-left">
        <view class="title-row">
          <text class="section-title">限时优惠</text>
          <AppIcon name="chevron-right" :size="16" />
        </view>
        <text class="subtitle">距结束还剩</text>
      </view>

      <view class="countdown-row">
        <text class="time-digit">{{ timer.h }}</text>
        <text class="time-sep">:</text>
        <text class="time-digit">{{ timer.m }}</text>
        <text class="time-sep">:</text>
        <text class="time-digit highlight">{{ timer.s }}</text>
      </view>
    </view>

    <scroll-view scroll-x class="product-scroll" :show-scrollbar="false">
      <view class="scroll-inner">
        <BasePressable
          v-for="product in products"
          :key="product.id"
          class="product-card"
          @click="$emit('click', product)"
        >
          <view class="img-wrapper">
            <image :src="product.spuPic" mode="aspectFill" class="product-img" />

            <view class="discount-badge">
              <text class="badge-text">-{{ getDiscountPercent(product) }}%</text>
            </view>
          </view>

          <view class="info-box">
            <text class="product-name">{{ product.spuName }}</text>
            <view class="price-row">
              <text class="flash-price">￥{{ product.flashPrice }}</text>
              <text class="original-price">￥{{ product.originalPrice }}</text>
            </view>
          </view>
        </BasePressable>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import type { FlashProductVO } from '@/api/home.types'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  products: {
    type: Array as () => FlashProductVO[],
    default: () => []
  },
  endTime: {
    type: Number,
    default: 0
  }
})

defineEmits(['click'])

const timer = ref({ h: '00', m: '00', s: '00' })
let intervalId: number | null = null

const padTime = (n: number) => String(Math.max(0, n)).padStart(2, '0')

const updateTimer = () => {
  const now = Date.now()
  const remainMs = Math.max(0, Number(props.endTime || 0) - now)
  const totalSeconds = Math.floor(remainMs / 1000)
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60

  timer.value = {
    h: padTime(h),
    m: padTime(m),
    s: padTime(s)
  }
}

const startTimer = () => {
  updateTimer()
  intervalId = setInterval(updateTimer, 1000) as unknown as number
}

const getDiscountPercent = (product: FlashProductVO) => {
  const original = Number(product.originalPrice || 0)
  const flash = Number(product.flashPrice || 0)
  if (!Number.isFinite(original) || original <= 0) return 0
  return Math.max(0, Math.round(((original - flash) / original) * 100))
}

onMounted(() => {
  startTimer()
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<style lang="scss" scoped>
.flash-sale-section {
  padding: 40px 0;
  width: 100%;
}

.section-header {
  padding: 0 24px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 32px;
}

.header-left {
  display: flex;
  flex-direction: column;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title {
  font-family: $theme-font-sans;
  font-size: 20px;
  font-weight: bold;
  font-style: normal;
  color: $theme-black;
  line-height: 1;
}

.subtitle {
  font-size: 10px;
  color: $theme-gray-400;
  margin-top: 8px;
  letter-spacing: 0.2em;
}

.countdown-row {
  display: flex;
  align-items: baseline;
  font-family: $theme-font-sans;
  font-size: 18px;
  font-weight: 500;
  color: $theme-black;
}

.time-sep {
  font-size: 14px;
  color: $theme-gray-400;
  margin: 0 2px;
}

.highlight {
  color: #dc2626;
}

.product-scroll {
  width: 100%;
  white-space: nowrap;
}

.scroll-inner {
  display: flex;
  padding-left: 24px;
  padding-right: 24px;
}

.product-card {
  display: inline-block;
  margin-right: 16px;
  flex-shrink: 0;
}

.img-wrapper {
  width: 160px;
  height: 220px;
  background-color: $theme-gray-50;
  margin-bottom: 16px;
  position: relative;
  overflow: hidden;
}

.product-img {
  width: 100%;
  height: 100%;
}

.discount-badge {
  position: absolute;
  top: 0;
  left: 0;
  background-color: #000;
  padding: 4px 8px;
}

.badge-text {
  color: #fff;
  font-size: 10px;
  font-weight: 500;
}

.info-box {
  width: 160px;
  padding-right: 8px;
}

.product-name {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: $theme-gray-900;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 4px;
}

.price-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.flash-price {
  @include app-price-text;
  font-size: 16px;
  font-weight: bold;
  color: $theme-black;
}

.original-price {
  @include app-price-text;
  font-size: 12px;
  color: $theme-gray-400;
  text-decoration: line-through;
}
</style>
