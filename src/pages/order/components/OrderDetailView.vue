<template>
  <view class="order-detail-view">
    <BaseNavBar title="订单详情" @back="handleBack" />

    <scroll-view :scroll-y="verticalScrollEnabled" class="content" :show-scrollbar="false">
      <view class="content-inner">
        <view v-if="loading" class="loading">
          <text class="loading-text">加载中...</text>
        </view>

        <template v-else-if="detail">
          <view class="section summary-block">
            <text class="summary-status">{{ detail.summaryStatusText }}</text>
            <text v-if="detail.canPay && countdownText" class="summary-countdown">
              支付剩余
              <text class="summary-countdown-time">{{ countdownText }}</text>
              ，订单将自动取消
            </text>
          </view>

          <BaseCard class="section" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
            <view class="plain-row">
              <text class="plain-label">订单号</text>
              <text class="plain-value">{{ detail.orderNo }}</text>
            </view>
            <view class="plain-row">
              <text class="plain-label">下单时间</text>
              <text class="plain-value">{{ detail.createTimeText }}</text>
            </view>
          </BaseCard>

          <BaseCard class="section" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
            <view class="section-head">
              <AppIcon name="map-pin" :size="16" color="#111827" />
              <text class="section-title">收货地址</text>
            </view>
            <text class="address-name">
              {{ detail.receiverName }}
              <text class="address-phone">{{ detail.receiverPhone }}</text>
            </text>
            <text class="address-detail">{{ detail.receiverAddressText }}</text>
          </BaseCard>

          <BaseCard class="section" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
            <view class="section-head section-head-between">
              <view class="section-head-left">
                <AppIcon name="package" :size="16" color="#111827" />
                <text class="section-title">商品清单</text>
              </view>
              <text class="section-subtitle">{{ detail.totalQuantityText }}</text>
            </view>

            <view v-for="(item, index) in detail.items" :key="index" class="item">
              <BaseImage :src="item.skuPic" class="item-img" mode="aspectFill" radius-preset="thumb" />
              <view class="item-info">
                <view class="item-row">
                  <text class="item-name">{{ item.spuName }}</text>
                  <text class="item-price">￥{{ item.subtotalText }}</text>
                </view>
                <text class="item-meta">{{ item.meta }}</text>
                <text class="item-qty">x{{ item.quantity }}</text>
              </view>
            </view>
          </BaseCard>

          <BaseCard class="section" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
            <view class="summary-row">
              <text class="summary-label">商品总额</text>
              <text class="summary-value">￥{{ detail.totalAmountText }}</text>
            </view>
            <view class="summary-row">
              <text class="summary-label">运费</text>
              <text class="summary-value">￥{{ detail.freightAmountText }}</text>
            </view>
            <view class="summary-row">
              <text class="summary-label">优惠</text>
              <text class="summary-value summary-discount">-￥{{ detail.discountAmountText }}</text>
            </view>
            <view class="total-row">
              <text class="total-label">实付款</text>
              <text class="total-value">￥{{ detail.payAmountText }}</text>
            </view>
          </BaseCard>
        </template>

        <view v-else class="empty">
          <text class="empty-text">订单不存在或已被删除</text>
        </view>
      </view>
    </scroll-view>

    <BaseActionBar
      v-if="detail && (detail.canCancel || detail.canPay)"
      fixed
      density="compact"
      mode="glass"
      :safe-bottom="true"
    >
      <BaseButton
        v-if="detail.canCancel"
        variant="secondary"
        :custom-style="{ flex: '1', height: '80rpx', borderRadius: '40rpx' }"
        :label-style="{ fontSize: '22rpx', letterSpacing: '0.08em' }"
        :loading="actionLoading"
        :disabled="actionLoading"
        @click="handleCancel"
      >
        取消订单
      </BaseButton>

      <BaseButton
        v-if="detail.canPay"
        variant="primary"
        :custom-style="{ flex: '1', height: '80rpx', borderRadius: '40rpx' }"
        :label-style="{ fontSize: '22rpx', letterSpacing: '0.08em' }"
        :disabled="actionLoading"
        @click="handlePay"
      >
        去支付
      </BaseButton>
    </BaseActionBar>

    <CancelOrderSheet
      :open="cancelSheetOpen"
      :loading="actionLoading"
      @close="closeCancelSheet"
      @submit="submitCancel"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { cancelOrder, getOrderDetail } from '@/api/order.api'
import { PAYMENT_BOOTSTRAP_STORAGE_KEY } from '@/api/order.types'
import {
  buildPaymentBootstrapFromOrderDetail,
  formatOrderCountdown,
  resolveServerOffsetMs,
  type OrderDetailModel,
  type PaymentPageBootstrap
} from '@/api/order.mapper'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import CancelOrderSheet from './CancelOrderSheet.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { toast } from '@/utils/feedback'
import { buildUrl, navigateBackOrReLaunch, openPage } from '@/utils/auth'
import { useCartStore } from '@/stores/cart'
import { useSwipeVerticalScrollEnabled } from '@/utils/swipeGesture'

const props = withDefaults(
  defineProps<{
    orderNo: string
    embed?: boolean
  }>(),
  {
    embed: false
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'changed'): void
  (e: 'open-payment', orderNo: string): void
}>()

const loading = ref(false)
const actionLoading = ref(false)
const detail = ref<OrderDetailModel | null>(null)
const paymentBootstrap = ref<PaymentPageBootstrap | null>(null)
const verticalScrollEnabled = useSwipeVerticalScrollEnabled()
const cart = useCartStore()
const cancelSheetOpen = ref(false)
const nowMs = ref(Date.now())
const detailServerOffsetMs = ref(0)
let countdownTimer: number | null = null

const normalizedOrderNo = computed(() => String(props.orderNo || '').trim())
const countdownText = computed(() => {
  if (!detail.value?.canPay) return ''
  return formatOrderCountdown(detail.value.payExpireTime, detailServerOffsetMs.value, nowMs.value)
})
const loadDetail = async () => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo) {
    detail.value = null
    paymentBootstrap.value = null
    detailServerOffsetMs.value = 0
    return
  }

  loading.value = true
  try {
    const res = await getOrderDetail(orderNo)
    detail.value = res.data || null
    paymentBootstrap.value = detail.value ? buildPaymentBootstrapFromOrderDetail(detail.value) : null
    detailServerOffsetMs.value = resolveServerOffsetMs(detail.value?.serverTime, Date.now())
  } catch {
    detail.value = null
    paymentBootstrap.value = null
    detailServerOffsetMs.value = 0
  } finally {
    loading.value = false
  }
}

watch(normalizedOrderNo, () => {
  void loadDetail()
})

const handleBack = () => {
  if (props.embed) {
    emit('close')
    return
  }
  navigateBackOrReLaunch(buildUrl('/pages/home/index', { tab: 'Account' }))
}

const handlePay = async () => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo) {
    toast('订单编号缺失')
    return
  }

  try {
    const detailRes = await getOrderDetail(orderNo)
    if (detailRes.data) {
      detail.value = detailRes.data
      paymentBootstrap.value = buildPaymentBootstrapFromOrderDetail(detailRes.data)
      detailServerOffsetMs.value = resolveServerOffsetMs(detailRes.data.serverTime, Date.now())
      uni.setStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY, buildPaymentBootstrapFromOrderDetail(detailRes.data))
    } else if (paymentBootstrap.value) {
      uni.setStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY, paymentBootstrap.value)
    }
  } catch {
    if (paymentBootstrap.value) {
      uni.setStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY, paymentBootstrap.value)
    }
  }

  if (props.embed) {
    emit('open-payment', orderNo)
    return
  }

  openPage({
    pageUrl: buildUrl('/pages/order/payment', { orderNo }),
    standaloneUrl: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo })
  })
}

const handleCancel = () => {
  if (!normalizedOrderNo.value || actionLoading.value) return
  cancelSheetOpen.value = true
}

const closeCancelSheet = () => {
  if (actionLoading.value) return
  cancelSheetOpen.value = false
}

const submitCancel = async (payload: { restoreCart: boolean }) => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo || actionLoading.value) return

  actionLoading.value = true
  try {
    const res = await cancelOrder(orderNo, payload.restoreCart ? 1 : 0)
    if (res.data) {
      await cart.syncFromServer({ pageNum: 1, pageSize: 20, preservePending: false })
      cancelSheetOpen.value = false
      emit('changed')
      await loadDetail()
    }
  } finally {
    actionLoading.value = false
  }
}

onMounted(() => {
  countdownTimer = setInterval(() => {
    nowMs.value = Date.now()
  }, 1000) as unknown as number
  void loadDetail()
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
})

defineExpose({
  reload: loadDetail
})
</script>

<style lang="scss" scoped>
.order-detail-view {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $theme-gray-50;
  overflow: hidden;
}

.content {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.content-inner {
  padding: 24rpx 32rpx;
  padding-bottom: calc(240rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.loading,
.empty {
  padding: 80rpx 0;
  text-align: center;
}

.loading-text,
.empty-text {
  font-size: 24rpx;
  color: $theme-gray-400;
}

.section {
  margin-bottom: 24rpx;
}

.summary-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: 8rpx 0 4rpx;
}

.summary-status {
  font-size: 32rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.summary-countdown {
  font-size: 22rpx;
  font-weight: 500;
  color: $theme-gray-500;
  text-align: center;
}

.summary-countdown-time {
  margin: 0 6rpx;
  color: #ef4444;
}

.plain-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24rpx;
  padding: 12rpx 0;
}

.plain-label {
  font-size: 22rpx;
  color: $theme-gray-400;
}

.plain-value {
  font-size: 24rpx;
  font-weight: 600;
  color: $theme-gray-900;
  text-align: right;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.section-head-between {
  justify-content: space-between;
}

.section-head-left {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.section-title {
  font-size: 22rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.section-subtitle {
  font-size: 18rpx;
  color: $theme-gray-400;
}

.address-name {
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.address-phone {
  margin-left: 12rpx;
  font-size: 22rpx;
  font-weight: 400;
  color: $theme-gray-400;
}

.address-detail {
  margin-top: 10rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: $theme-gray-500;
}

.item {
  display: flex;
  gap: 24rpx;
  margin-top: 18rpx;
}

.item-img {
  width: 120rpx;
  height: 120rpx;
  background: $theme-gray-100;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-row {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
}

.item-name {
  flex: 1;
  min-width: 0;
  font-size: 24rpx;
  font-weight: 700;
  color: $theme-gray-900;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-price {
  flex-shrink: 0;
  @include app-price-text;
  font-size: 24rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.item-meta {
  display: block;
  font-size: 20rpx;
  color: $theme-gray-400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-qty {
  margin-top: 8rpx;
  display: block;
  font-size: 20rpx;
  color: $theme-gray-500;
  line-height: 1;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: $theme-gray-500;
  margin-bottom: 12rpx;
}

.summary-value {
  color: $theme-gray-900;
}

.summary-discount {
  color: $theme-gray-900;
  font-weight: 500;
}

.total-row {
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid $theme-gray-100;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total-label {
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.total-value {
  @include app-price-text;
  font-size: 40rpx;
  font-weight: 700;
  color: $theme-gray-900;
}
</style>
