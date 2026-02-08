<template>
  <view class="order-detail-view">
    <BaseNavBar title="订单详情" @back="handleBack" />

    <scroll-view scroll-y class="content" :show-scrollbar="false">
      <view class="content-inner">
        <view v-if="loading" class="loading">
          <text class="loading-text">加载中...</text>
        </view>

        <template v-else-if="detail">
          <BaseCard class="section" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
            <view class="row">
              <text class="label">订单号</text>
              <text class="value">{{ detail.orderNo }}</text>
            </view>
            <view class="row">
              <text class="label">下单时间</text>
              <text class="value">{{ detail.createTimeText }}</text>
            </view>
            <view class="row">
              <text class="label">订单状态</text>
              <text class="value" :class="{ danger: detail.status === 5 }">{{ detail.statusText }}</text>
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
            <view class="section-head">
              <AppIcon name="package" :size="16" color="#111827" />
              <text class="section-title">商品清单</text>
            </view>

            <view v-for="(it, idx) in detail.items" :key="idx" class="item">
              <image :src="it.skuPic" class="item-img" mode="aspectFill" />
              <view class="item-info">
                <view class="item-row">
                  <text class="item-name">{{ it.spuName }}</text>
                  <text class="item-price">￥{{ it.subtotalText }}</text>
                </view>
                <text class="item-meta">{{ it.meta }}</text>
                <text class="item-qty">数量: {{ it.quantity }}</text>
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
        :label-style="{ fontSize: '22rpx', letterSpacing: '0.16em', textTransform: 'uppercase' }"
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
        :label-style="{ fontSize: '22rpx', letterSpacing: '0.16em', textTransform: 'uppercase' }"
        :disabled="actionLoading"
        @click="handlePay"
      >
        去支付
      </BaseButton>
    </BaseActionBar>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { cancelOrder, getOrderDetail } from '@/api/order.api'
import { convertToOrderDetail, type OrderDetailModel } from '@/api/order.mapper'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { toast, toastSuccess } from '@/utils/feedback'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth'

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

const normalizedOrderNo = computed(() => String(props.orderNo || '').trim())

const loadDetail = async () => {
  const no = normalizedOrderNo.value
  if (!no) {
    detail.value = null
    return
  }

  loading.value = true
  try {
    const res = await getOrderDetail(no)
    detail.value = res.data ? convertToOrderDetail(res.data) : null
  } catch {
    detail.value = null
  } finally {
    loading.value = false
  }
}

watch(normalizedOrderNo, () => loadDetail())

const handleBack = () => {
  if (props.embed) {
    emit('close')
    return
  }
  try {
    const pages = getCurrentPages?.() as any[]
    if (Array.isArray(pages) && pages.length > 1) {
      uni.navigateBack()
      return
    }
  } catch {
    // ignore
  }
  uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account' }) })
}

const handlePay = () => {
  const no = normalizedOrderNo.value
  if (!no) {
    toast('订单编号缺失')
    return
  }

  const isStandalone = isIOSStandaloneWebApp()
  const redirectUrl = isStandalone
    ? buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo: no })
    : buildUrl('/pages/order/payment', { orderNo: no })
  if (!checkLogin({ redirectUrl })) return

  if (props.embed) {
    emit('open-payment', no)
    return
  }

  if (isStandalone) {
    uni.reLaunch({ url: redirectUrl })
    return
  }

  uni.navigateTo({ url: buildUrl('/pages/order/payment', { orderNo: no }) })
}

const handleCancel = async () => {
  const no = normalizedOrderNo.value
  if (!no) return
  if (actionLoading.value) return

  actionLoading.value = true
  try {
    const res = await cancelOrder(no)
    if (res.data) {
      toastSuccess('已取消订单')
      emit('changed')
      await loadDetail()
    }
  } catch {
    // toast 已由 request 统一处理
  } finally {
    actionLoading.value = false
  }
}

onMounted(() => {
  loadDetail()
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

.row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 24rpx;
  padding: 14rpx 0;
  border-bottom: 1rpx solid $theme-gray-100;
}

.row:last-child {
  border-bottom: 0;
}

.label {
  font-size: 22rpx;
  color: $theme-gray-400;
  flex-shrink: 0;
}

.value {
  font-size: 24rpx;
  font-weight: 600;
  color: $theme-gray-900;
  text-align: right;
}

.value.danger {
  color: #ef4444;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.section-title {
  font-size: 22rpx;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: $theme-gray-900;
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
  border-radius: var(--app-radius-sm);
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
  margin-top: 8rpx;
  font-size: 20rpx;
  color: $theme-gray-400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-qty {
  margin-top: 8rpx;
  font-size: 20rpx;
  color: $theme-gray-500;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 24rpx;
  color: $theme-gray-500;
  margin-bottom: 12rpx;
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

