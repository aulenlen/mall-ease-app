<template>
  <view class="flash-sale-section">
    <view class="section-header">
      <view class="header-left">
        <BasePressable class="title-row title-row--link" :pressed-scale="0.98" @click="$emit('open')">
          <text class="section-title">限时优惠</text>
          <AppIcon name="chevron-right" :size="16" />
        </BasePressable>
        <text class="subtitle">{{ subtitle }}</text>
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
          <BaseImage :src="product.spuPic" mode="aspectFill" radius-preset="thumb" class="img-wrapper">
            <view class="discount-badge">
              <text class="badge-text">-{{ getDiscountPercent(product) }}%</text>
            </view>
          </BaseImage>

          <view class="info-box">
            <text class="product-name">{{ product.spuName }}</text>
            <view class="price-row">
              <text class="flash-price">￥{{ product.flashPrice }}</text>
              <text class="original-price">￥{{ product.compareAtPrice }}</text>
            </view>
          </view>
        </BasePressable>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import type { HomeFlashProductModel } from '@/api/home.mapper'
import BaseImage from '@/components/base/BaseImage.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  products: {
    type: Array as () => HomeFlashProductModel[],
    default: () => []
  },
  endTime: {
    type: Number,
    default: 0
  },
  startTime: {
    type: Number,
    default: 0
  },
  timeStatus: {
    type: Number,
    default: 0
  },
  serverTime: {
    type: Number,
    default: 0
  }
})

defineEmits(['click', 'open'])

const timer = ref({ h: '00', m: '00', s: '00' })
let intervalId: number | null = null
const serverTimeOffset = ref(0)
const syncedServerTime = ref(0)

const padTime = (n: number) => String(Math.max(0, n)).padStart(2, '0')

const resolvedStatus = computed(() => {
  const now = Date.now() + serverTimeOffset.value
  const startTime = Number(props.startTime || 0)
  const endTime = Number(props.endTime || 0)

  if (startTime > 0 && now < startTime) return 0
  if (endTime > 0 && now >= endTime) return 2
  if (startTime > 0 && endTime > 0) return 1
  return Number(props.timeStatus || 0)
})

const subtitle = computed(() => {
  if (resolvedStatus.value === 1) return '距结束还剩'
  if (resolvedStatus.value === 0) return '距开始还剩'
  return '本场已结束'
})

const updateTimer = () => {
  if (Number(props.serverTime || 0) > 0 && Number(props.serverTime || 0) !== syncedServerTime.value) {
    syncedServerTime.value = Number(props.serverTime || 0)
    serverTimeOffset.value = syncedServerTime.value - Date.now()
  }

  const now = Date.now() + serverTimeOffset.value
  const targetTime = resolvedStatus.value === 0 ? Number(props.startTime || 0) : Number(props.endTime || 0)
  const remainMs = Math.max(0, targetTime - now)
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
  if (Number(props.serverTime || 0) > 0) {
    syncedServerTime.value = Number(props.serverTime || 0)
    serverTimeOffset.value = syncedServerTime.value - Date.now()
  }
  updateTimer()
  intervalId = setInterval(updateTimer, 1000) as unknown as number
}

const getDiscountPercent = (product: HomeFlashProductModel) => {
  const original = Number(product.compareAtPrice || 0)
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

.title-row--link {
  display: inline-flex;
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
