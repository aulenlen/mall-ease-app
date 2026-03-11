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
      :default-page-size="PAGE_SIZE"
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
              <text class="card-time">{{ card.createTimeText }}</text>
              <text class="card-status" :class="{ danger: card.status === 5 }">{{ card.statusText }}</text>
            </view>

            <view class="items">
              <view v-for="(it, idx) in card.items.slice(0, 2)" :key="idx" class="item">
                <image :src="it.skuPic" class="item-img" mode="aspectFill" />
                <view class="item-info">
                  <text class="item-name">{{ it.spuName }}</text>
                  <text class="item-meta">{{ it.meta }}</text>
                </view>
              </view>
              <text v-if="card.items.length > 2" class="more">共 {{ card.items.length }} 件商品</text>
            </view>

            <view class="card-foot">
              <text class="pay-label">
                实付款：
                <text class="pay-value">￥{{ card.payAmountText }}</text>
              </text>

              <view class="actions">
                <view
                  v-if="card.canTrack"
                  class="action-btn"
                  @click.stop="handleTrack()"
                >
                  <text class="action-text">查看物流</text>
                </view>

                <view
                  v-if="card.canCancel"
                  class="action-btn"
                  @click.stop="handleCancel(card.orderNo)"
                >
                  <text class="action-text">取消订单</text>
                </view>

                <view
                  v-if="card.canPay"
                  class="action-btn action-primary"
                  @click.stop="handlePay(card.orderNo)"
                >
                  <text class="action-text action-primary-text">去支付</text>
                </view>
              </view>
            </view>
          </BaseCard>
        </template>
      </view>
    </BasePagingView>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { getOrderList, cancelOrder } from '@/api/order.api'
import type { OrderStatus, OrderVO } from '@/api/order.types'
import { convertToOrderCard, getOrderTabs, isOrderTabKey, tabToStatus, type OrderTabKey } from '@/api/order.mapper'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BasePagingView from '@/components/base/BasePagingView.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { toast, toastSuccess } from '@/utils/feedback'
import { buildUrl, navigateBackOrReLaunch, openPage } from '@/utils/auth'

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
const PAGE_SIZE = 20

const cards = computed(() => orders.value.map(convertToOrderCard))

const requestReload = async (clearList: boolean = false) => {
  loaded.value = false
  if (clearList) orders.value = []
  await paging.value?.reload?.()
}

const queryOrders = async (pageNo: number, pageSize: number) => {
  try {
    const status = tabToStatus(activeTab.value) as OrderStatus | undefined
    const res = await getOrderList(
      {
        status,
        pageNum: pageNo,
        pageSize
      },
      { showError: true }
    )

    const list = Array.isArray(res.data?.list) ? res.data.list : []
    const total = Number(res.data?.total ?? list.length)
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
  const no = String(orderNo || '').trim()
  if (!no) {
    toast('订单编号缺失')
    return
  }

  if (props.embed) {
    emit('open-detail', no)
    return
  }

  openPage({
    pageUrl: buildUrl('/pages/order/detail', { orderNo: no }),
    standaloneUrl: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderNo: no })
  })
}

const handlePay = (orderNo: string) => {
  const no = String(orderNo || '').trim()
  if (!no) {
    toast('订单编号缺失')
    return
  }

  if (props.embed) {
    emit('open-payment', no)
    return
  }

  openPage({
    pageUrl: buildUrl('/pages/order/payment', { orderNo: no }),
    standaloneUrl: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo: no })
  })
}

const handleTrack = () => {
  toast('物流功能暂未接入')
}

const handleCancel = async (orderNo: string) => {
  const no = String(orderNo || '').trim()
  if (!no) {
    toast('订单编号缺失')
    return
  }

  try {
    const res = await cancelOrder(no)
    if (res.data) {
      toastSuccess('已取消订单')
      await requestReload()
    }
  } catch {
    // toast 由 request 统一处理
  }
}

defineExpose({
  reload: async () => {
    await requestReload(true)
  }
})

onMounted(() => {
  void requestReload(true)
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
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid $theme-gray-100;
  margin-bottom: 20rpx;
}

.card-time {
  font-size: 20rpx;
  color: $theme-gray-400;
}

.card-status {
  font-size: 24rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.card-status.danger {
  color: #ef4444;
}

.items {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.item {
  display: flex;
  gap: 16rpx;
}

.item-img {
  width: 112rpx;
  height: 112rpx;
  background: $theme-gray-100;
  border-radius: var(--app-radius-xs);
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6rpx;
}

.item-name {
  font-size: 24rpx;
  font-weight: 700;
  color: $theme-gray-900;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-meta {
  font-size: 20rpx;
  color: $theme-gray-400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.more {
  font-size: 20rpx;
  color: $theme-gray-400;
}

.card-foot {
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.pay-label {
  font-size: 22rpx;
  color: $theme-gray-600;
}

.pay-value {
  margin-left: 8rpx;
  @include app-price-text;
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 12rpx;
}

.action-btn {
  padding: 10rpx 18rpx;
  border: 1rpx solid rgba(0, 0, 0, 0.08);
  border-radius: var(--app-radius-xs);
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
