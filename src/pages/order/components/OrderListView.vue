<template>
  <view class="order-list-view">
    <BaseNavBar title="我的订单" @back="handleBack" />

    <scroll-view scroll-x class="tabs" :show-scrollbar="false">
      <view class="tabs-inner">
        <BasePressable
          v-for="tab in tabs"
          :key="tab.key"
          class="tab"
          :class="{ active: activeTab === tab.key }"
          :pressed-scale="0.98"
          @click="activeTab = tab.key"
        >
          <text class="tab-text">{{ tab.label }}</text>
          <view v-if="activeTab === tab.key" class="tab-indicator" />
        </BasePressable>
      </view>
    </scroll-view>

    <BasePagingView
      ref="paging"
      v-model="orders"
      class="list"
      :fixed="false"
      :auto="false"
      :hide-empty-view="true"
      :default-page-size="pageSize"
      :show-scrollbar="false"
      @query="queryOrders"
    >
      <view class="list-inner">
        <view v-if="loaded && cards.length === 0" class="empty">
          <text class="empty-text">暂无相关订单</text>
        </view>

        <template v-else>
          <BaseCard
            v-for="card in cards"
            :key="card.orderNo"
            class="order-card"
            padding="32rpx"
            border="var(--app-border-card)"
            shadow="var(--app-shadow-md)"
            @click="openDetail(card.orderNo)"
          >
            <view class="card-head">
              <view class="card-head-right">
                <text class="card-status" :class="{ danger: card.status === 5 }">
                  {{ card.statusCountdownText }}
                  <text v-if="card.canPay && countdownMap[card.orderNo]" class="card-countdown-inline">
                    {{ countdownMap[card.orderNo] }}
                  </text>
                </text>
              </view>
            </view>

            <view v-if="card.displayMode === 'single' && card.singleItem" class="order-body single-body">
              <BaseImage :src="card.singleItem.skuPic" class="single-item-img" mode="aspectFill" radius-preset="thumb" />

              <view class="single-item-main">
                <text class="single-item-name">{{ card.singleItem.spuName }}</text>
                <text class="single-item-meta">{{ card.singleItem.meta }}</text>
                <text class="single-item-qty">x{{ card.singleItem.quantity }}</text>
              </view>

              <view class="summary-side">
                <text class="summary-amount">￥{{ card.payAmountText }}</text>
                <text class="summary-count">{{ card.totalQuantityText }}</text>
              </view>
            </view>

            <view v-else class="order-body multi-body">
              <view class="multi-preview">
                <BaseImage
                  v-for="(image, index) in card.previewImages"
                  :key="`${card.orderNo}-${index}`"
                  :src="image"
                  class="multi-preview-img"
                  mode="aspectFill"
                  radius-preset="thumb"
                />
              </view>

              <view class="summary-side">
                <text class="summary-amount">￥{{ card.payAmountText }}</text>
                <text class="summary-count">{{ card.totalQuantityText }}</text>
              </view>
            </view>

            <view class="actions">
              <view v-if="card.canTrack" class="action-btn" @click.stop="handleTrack">
                <text class="action-text">查看物流</text>
              </view>

              <view v-if="card.canCancel" class="action-btn" @click.stop="handleCancel(card.orderNo)">
                <text class="action-text">取消订单</text>
              </view>

              <view v-if="card.canPay" class="action-btn action-primary" @click.stop="handlePay(card.orderNo)">
                <text class="action-text action-primary-text">去支付</text>
              </view>
            </view>
          </BaseCard>
        </template>
      </view>
    </BasePagingView>

    <CancelOrderSheet
      :open="cancelSheetOpen"
      :loading="cancelLoading"
      @close="closeCancelSheet"
      @submit="submitCancel"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { cancelOrder, getOrderDetail, getOrderList } from '@/api/order.api'
import { PAYMENT_BOOTSTRAP_STORAGE_KEY, type OrderStatus, type OrderVO } from '@/api/order.types'
import {
  buildPaymentBootstrapFromOrder,
  convertToOrderCard,
  formatOrderCountdown,
  getOrderTabs,
  isOrderTabKey,
  normalizeOrderNo,
  resolveServerOffsetMs,
  tabToStatus,
  type OrderTabKey
} from '@/api/order.mapper'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BasePagingView from '@/components/base/BasePagingView.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import CancelOrderSheet from './CancelOrderSheet.vue'
import { toast } from '@/utils/feedback'
import { buildUrl, navigateBackOrReLaunch, openPage } from '@/utils/auth'
import { useCartStore } from '@/stores/cart'

const props = withDefaults(
  defineProps<{
    embed?: boolean
    initialTab?: OrderTabKey
  }>(),
  {
    embed: false,
    initialTab: 'all'
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'open-detail', orderNo: string): void
  (e: 'open-payment', orderNo: string): void
}>()

const tabs = getOrderTabs()
const activeTab = ref<OrderTabKey>(isOrderTabKey(props.initialTab) ? props.initialTab : 'all')
const paging = ref<any>(null)
const orders = ref<OrderVO[]>([])
const loaded = ref(false)
const pageSize = 20
const cart = useCartStore()
const cancelSheetOpen = ref(false)
const cancelLoading = ref(false)
const pendingCancelOrderNo = ref('')
const listServerOffsetMs = ref(0)
const nowMs = ref(Date.now())
let countdownTimer: number | null = null

const cards = computed(() => orders.value.map(convertToOrderCard))
const countdownMap = computed(() => {
  const result: Record<string, string> = {}
  for (const order of orders.value) {
    if (order.status !== 5) continue
    const orderNo = normalizeOrderNo(order as Record<string, any>)
    if (!orderNo) continue
    result[orderNo] = formatOrderCountdown(order.payExpireTime, listServerOffsetMs.value, nowMs.value)
  }
  return result
})

const requestReload = async (clearList = false) => {
  loaded.value = false
  if (clearList) orders.value = []
  await paging.value?.reload?.()
}

const queryOrders = async (pageNo: number, size: number) => {
  try {
    const status = tabToStatus(activeTab.value) as OrderStatus | undefined
    const res = await getOrderList(
      {
        status,
        pageNum: pageNo,
        pageSize: size
      },
      { showError: true }
    )

    const list = Array.isArray(res.data?.list) ? res.data.list : []
    const total = Number(res.data?.total ?? list.length)
    listServerOffsetMs.value = resolveServerOffsetMs(res.data?.serverTime, Date.now())
    loaded.value = true
    await paging.value?.completeByTotal?.(list, Number.isFinite(total) && total >= 0 ? total : list.length)
  } catch {
    if (pageNo === 1) orders.value = []
    loaded.value = true
    toast('加载订单失败')
    await paging.value?.completeByError?.('加载订单失败')
  }
}

watch(activeTab, () => {
  void requestReload(true)
})

watch(
  () => props.initialTab,
  (value) => {
    if (!isOrderTabKey(String(value || ''))) return
    if (activeTab.value === value) return
    activeTab.value = value
  }
)

const handleBack = () => {
  if (props.embed) {
    emit('close')
    return
  }
  navigateBackOrReLaunch(buildUrl('/pages/home/index', { tab: 'Account' }))
}

const openDetail = (orderNo: string) => {
  const normalized = String(orderNo || '').trim()
  if (!normalized) {
    toast('订单编号缺失')
    return
  }

  if (props.embed) {
    emit('open-detail', normalized)
    return
  }

  openPage({
    pageUrl: buildUrl('/pages/order/detail', { orderNo: normalized }),
    standaloneUrl: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderNo: normalized })
  })
}

const cachePaymentBootstrap = (orderNo: string) => {
  const normalized = String(orderNo || '').trim()
  if (!normalized) return

  const current = orders.value.find((item) => normalizeOrderNo(item as Record<string, any>) === normalized)
  if (!current) return

  uni.setStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY, {
    orderNo: normalized,
    payAmount: Number(current.payAmount || 0),
    orderStatus: current.status,
    payExpireTime: String(current.payExpireTime || '').trim() || undefined,
    serverTime: listServerOffsetMs.value ? new Date(nowMs.value + listServerOffsetMs.value).toISOString() : undefined
  })
}

const handlePay = async (orderNo: string) => {
  const normalized = String(orderNo || '').trim()
  if (!normalized) {
    toast('订单编号缺失')
    return
  }

  try {
    const detailRes = await getOrderDetail(normalized)
    if (detailRes.data) {
      uni.setStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY, buildPaymentBootstrapFromOrder(detailRes.data))
    } else {
      cachePaymentBootstrap(normalized)
    }
  } catch {
    cachePaymentBootstrap(normalized)
  }

  if (props.embed) {
    emit('open-payment', normalized)
    return
  }

  openPage({
    pageUrl: buildUrl('/pages/order/payment', { orderNo: normalized }),
    standaloneUrl: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo: normalized })
  })
}

const handleTrack = () => {
  toast('物流功能暂未接入')
}

const handleCancel = (orderNo: string) => {
  const normalized = String(orderNo || '').trim()
  if (!normalized) {
    toast('订单编号缺失')
    return
  }

  pendingCancelOrderNo.value = normalized
  cancelSheetOpen.value = true
}

const closeCancelSheet = () => {
  if (cancelLoading.value) return
  cancelSheetOpen.value = false
  pendingCancelOrderNo.value = ''
}

const submitCancel = async (payload: { restoreCart: boolean }) => {
  const orderNo = String(pendingCancelOrderNo.value || '').trim()
  if (!orderNo || cancelLoading.value) return

  cancelLoading.value = true
  try {
    const res = await cancelOrder(orderNo, payload.restoreCart ? 1 : 0)
    if (res.data) {
      await Promise.all([
        requestReload(),
        cart.syncFromServer({ pageNum: 1, pageSize: 20, preservePending: false })
      ])
      cancelSheetOpen.value = false
      pendingCancelOrderNo.value = ''
    }
  } finally {
    cancelLoading.value = false
  }
}

defineExpose({
  reload: async () => {
    await requestReload(true)
  }
})

onMounted(() => {
  countdownTimer = setInterval(() => {
    nowMs.value = Date.now()
  }, 1000) as unknown as number
  void requestReload(true)
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
})
</script>

<style lang="scss" scoped>
.order-list-view {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $theme-gray-50;
  overflow: hidden;
}

.tabs {
  background: $app-surface;
  border-bottom: 1rpx solid $theme-gray-100;
}

.tabs-inner {
  display: flex;
  gap: 8rpx;
  padding: 0 16rpx;
}

.tab {
  flex: 0 0 auto;
  padding: 24rpx 24rpx;
  position: relative;
}

.tab-text {
  font-size: 26rpx;
  font-weight: 600;
  color: $theme-gray-400;
  white-space: nowrap;
}

.tab.active .tab-text {
  color: $theme-gray-900;
}

.tab-indicator {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 8rpx;
  width: 24rpx;
  height: 4rpx;
  background: $theme-gray-900;
  border-radius: var(--app-radius-pill);
}

.list {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.list-inner {
  padding: 24rpx 32rpx;
  padding-bottom: calc(32rpx + var(--app-safe-bottom) + var(--app-tabbar-height));
  box-sizing: border-box;
}

.empty {
  padding: 80rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 24rpx;
  color: $theme-gray-400;
}

.order-card {
  margin-bottom: 24rpx;
}

.card-head {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20rpx;
}

.card-head-right {
  display: flex;
  align-items: flex-end;
}

.card-status {
  font-size: 24rpx;
  font-weight: 600;
  color: $theme-gray-900;
}

.card-status.danger {
  color: #ef4444;
}

.card-countdown-inline {
  margin-left: 10rpx;
  font-size: 24rpx;
  font-weight: 600;
  color: #ef4444;
}

.order-body {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.single-item-img {
  width: 144rpx;
  height: 144rpx;
  background: $theme-gray-100;
  flex-shrink: 0;
}

.single-item-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.single-item-name {
  font-size: 26rpx;
  font-weight: 700;
  color: $theme-gray-900;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.single-item-meta {
  font-size: 22rpx;
  color: $theme-gray-400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.single-item-qty {
  font-size: 22rpx;
  color: $theme-gray-500;
}

.multi-preview {
  display: flex;
  gap: 16rpx;
  flex: 1;
}

.multi-preview-img {
  width: 132rpx;
  height: 132rpx;
  background: $theme-gray-100;
}

.summary-side {
  min-width: 180rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: center;
  gap: 10rpx;
}

.summary-amount {
  @include app-price-text;
  font-size: 34rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.summary-count {
  font-size: 20rpx;
  color: $theme-gray-500;
}

.actions {
  margin-top: 24rpx;
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12rpx;
}

.action-btn {
  padding: 12rpx 22rpx;
  border: 1rpx solid rgba(0, 0, 0, 0.08);
  border-radius: var(--app-radius-pill);
  background: $app-surface;
}

.action-text {
  font-size: 20rpx;
  font-weight: 700;
  color: $theme-gray-700;
}

.action-primary {
  border-color: #000;
  background: #000;
}

.action-primary-text {
  color: #fff;
}
</style>
