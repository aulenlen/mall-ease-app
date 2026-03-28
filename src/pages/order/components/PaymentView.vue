<template>
  <view class="payment-view">
    <BaseNavBar title="支付收银台" @back="handleBack" />

    <scroll-view :scroll-y="verticalScrollEnabled" class="payment-scroll" :show-scrollbar="false">
      <view class="payment-content">
        <BaseCard class="section amount-card" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
          <view v-if="showTimer" class="timer-chip">
            <AppIcon name="smartphone" :size="14" color="#ffffff" />
            <text class="timer-text">支付剩余时间 {{ timerText }}</text>
          </view>

          <view class="amount-wrap">
            <text class="amount-label">支付金额</text>
            <text class="amount-value">￥{{ amountText }}</text>
            <text v-if="statusText" class="status-text">当前状态：{{ statusText }}</text>
          </view>
        </BaseCard>

        <BaseCard class="section channel-card" padding="0" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
          <BasePressable
            v-for="item in channels"
            :key="item.key"
            class="channel-item"
            :class="{ active: selectedChannel === item.code, disabled: !item.enabled }"
            :disabled="processing || cancelLoading"
            :pressed-scale="item.enabled ? 0.98 : 1"
            pressed-bg-color="var(--app-press-bg-soft)"
            @click="selectChannel(item)"
          >
            <view class="channel-left">
              <view class="channel-icon" :class="{ active: selectedChannel === item.code }">
                <AppIcon
                  :name="getChannelIcon(item.key)"
                  :size="18"
                  :color="selectedChannel === item.code ? '#ffffff' : '#6b7280'"
                />
              </view>
              <view class="channel-meta">
                <text class="channel-name">{{ item.label }}</text>
                <text v-if="!item.enabled" class="channel-tip">暂未开放</text>
              </view>
            </view>
            <AppIcon v-if="selectedChannel === item.code" name="check" :size="16" color="#111827" />
          </BasePressable>
        </BaseCard>
      </view>
    </scroll-view>

    <BaseActionBar fixed mode="solid" :safe-bottom="true">
      <view class="payment-actions">
        <BaseButton
          v-if="canCancel"
          variant="secondary"
          :disabled="cancelLoading || processing"
          :custom-style="secondaryButtonStyle"
          @click="handleOpenCancel"
        >
          取消订单
        </BaseButton>
        <BaseButton
          :loading="processing"
          :disabled="processing || cancelLoading || paid || !normalizedOrderNo || isClosedOrExpired || !canPayOrder"
          :custom-style="primaryButtonStyle"
          :label-style="{ fontSize: '24rpx', letterSpacing: '0.04em' }"
          @click="handlePay"
        >
          {{ buttonText }}
        </BaseButton>
      </view>
    </BaseActionBar>

    <CancelOrderSheet
      :open="cancelSheetOpen"
      :loading="cancelLoading"
      @close="closeCancelSheet"
      @submit="submitCancel"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import CancelOrderSheet from './CancelOrderSheet.vue'
import { cancelOrder, getOrderDetail } from '@/api/order.api'
import { createPayment, payPayment } from '@/api/payment.api'
import {
  getPaymentChannelOptions,
  getPaymentStatusText,
  isPaymentSuccess,
  normalizePayForm,
  normalizePaymentNo,
  normalizePaymentStatus,
  type PaymentChannelKey,
  type PaymentChannelOption
} from '@/api/payment.mapper'
import {
  ORDER_STATUS,
  ORDER_STATUS_TEXT,
  PAYMENT_BOOTSTRAP_STORAGE_KEY,
  type OrderStatus
} from '@/api/order.types'
import type { PaymentPageBootstrap } from '@/api/order.mapper'
import { PAY_CHANNEL, PAYMENT_STATUS, type PayChannel, type PaymentStatus } from '@/api/payment.types'
import { PAYMENT_SUCCESS_POLICY } from '@/pages/order/payment.config'
import { buildUrl, navigateBackOrReLaunch } from '@/utils/auth'
import { toast, toastSuccess } from '@/utils/feedback'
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
  (e: 'success', orderNo: string): void
  (e: 'cancelled', orderNo: string): void
}>()

const channels = getPaymentChannelOptions()
const defaultChannel = channels.find((item) => item.enabled)?.code ?? channels[0]?.code ?? PAY_CHANNEL.MOCK
const selectedChannel = ref<PayChannel>(defaultChannel)
const processing = ref(false)
const payAmount = ref<number | null>(null)
const orderPayAmount = ref<number | null>(null)
const paymentNo = ref('')
const paymentStatus = ref<PaymentStatus | undefined>(undefined)
const orderStatus = ref<OrderStatus | undefined>(undefined)
const expireTime = ref('')
const remainingSeconds = ref(0)
const serverTimeOffsetMs = ref(0)
const verticalScrollEnabled = useSwipeVerticalScrollEnabled()
const cancelSheetOpen = ref(false)
const cancelLoading = ref(false)
const cart = useCartStore()
let countdownTimer: number | null = null

const normalizedOrderNo = computed(() => String(props.orderNo || '').trim())
const resolvedPayAmount = computed(() => {
  if (payAmount.value !== null) return payAmount.value
  if (orderPayAmount.value !== null) return orderPayAmount.value
  return 0
})
const amountText = computed(() => Number(resolvedPayAmount.value || 0).toFixed(2))
const paid = computed(() => isPaymentSuccess(paymentStatus.value))
const isClosed = computed(() => Number(paymentStatus.value) === Number(PAYMENT_STATUS.CLOSED))
const showTimer = computed(() => Boolean(expireTime.value))
const isClosedOrExpired = computed(() => isClosed.value || (showTimer.value && remainingSeconds.value <= 0))
const canPayOrder = computed(() => {
  if (!orderStatus.value) return true
  return orderStatus.value === ORDER_STATUS.PENDING_PAYMENT
})
const statusText = computed(() => {
  if (paymentStatus.value) return getPaymentStatusText(paymentStatus.value)
  if (orderStatus.value) return ORDER_STATUS_TEXT[orderStatus.value] || ''
  return ''
})
const timerText = computed(() => {
  const seconds = Math.max(0, remainingSeconds.value)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remain = seconds % 60
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remain).padStart(2, '0')}`
  }
  const totalMinutes = Math.floor(seconds / 60)
  return `${String(totalMinutes).padStart(2, '0')}:${String(remain).padStart(2, '0')}`
})
const canCancel = computed(() => {
  if (!normalizedOrderNo.value) return false
  if (processing.value || cancelLoading.value) return false
  if (!canPayOrder.value || paid.value) return false
  return !isClosedOrExpired.value
})
const buttonText = computed(() => {
  if (processing.value) return '支付中...'
  if (paid.value) return '已支付'
  if (!canPayOrder.value) return '订单不可支付'
  if (isClosedOrExpired.value) return '支付已过期'
  return '确认支付'
})
const primaryButtonStyle = computed(() => ({
  flex: '1',
  height: '84rpx',
  borderRadius: '42rpx'
}))
const secondaryButtonStyle = {
  flex: '1',
  height: '84rpx',
  borderRadius: '42rpx'
}

const getChannelIcon = (key: PaymentChannelKey) => {
  if (key === 'alipay') return 'wallet'
  if (key === 'wechat') return 'smartphone'
  return 'check'
}

const getServerNowMs = () => Date.now() + serverTimeOffsetMs.value

const stopCountdownTimer = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
}

const syncCountdown = () => {
  if (!expireTime.value) {
    remainingSeconds.value = 0
    return
  }

  const expireMs = Date.parse(expireTime.value)
  if (!Number.isFinite(expireMs)) {
    remainingSeconds.value = 0
    return
  }

  remainingSeconds.value = Math.max(0, Math.floor((expireMs - getServerNowMs()) / 1000))
  if (remainingSeconds.value <= 0) stopCountdownTimer()
}

const ensureCountdownTimer = () => {
  if (!expireTime.value || countdownTimer) return
  countdownTimer = setInterval(syncCountdown, 1000) as unknown as number
}

const applyPaymentPayload = (payload: Record<string, any>) => {
  const normalizedNo = normalizePaymentNo(payload)
  if (normalizedNo) paymentNo.value = normalizedNo

  const normalizedStatus = normalizePaymentStatus(payload)
  if (normalizedStatus) {
    paymentStatus.value = normalizedStatus
    if (normalizedStatus === PAYMENT_STATUS.SUCCESS) orderStatus.value = ORDER_STATUS.PAID
  }

  const nextExpireTime = String(payload?.expireTime || '').trim()
  if (nextExpireTime) expireTime.value = nextExpireTime

  const normalizedAmount = Number(payload?.payAmount ?? payload?.amount)
  if (Number.isFinite(normalizedAmount) && normalizedAmount >= 0) payAmount.value = normalizedAmount

  syncCountdown()
  ensureCountdownTimer()
}

const applyPaymentBootstrap = (payload: PaymentPageBootstrap) => {
  const normalizedAmount = Number(payload?.payAmount)
  if (Number.isFinite(normalizedAmount) && normalizedAmount >= 0) payAmount.value = normalizedAmount

  const normalizedOrderStatus = Number(payload?.orderStatus)
  if (
    normalizedOrderStatus === ORDER_STATUS.PENDING_SHIPMENT ||
    normalizedOrderStatus === ORDER_STATUS.PENDING_RECEIPT ||
    normalizedOrderStatus === ORDER_STATUS.COMPLETED ||
    normalizedOrderStatus === ORDER_STATUS.CANCELLED ||
    normalizedOrderStatus === ORDER_STATUS.PENDING_PAYMENT ||
    normalizedOrderStatus === ORDER_STATUS.PAID
  ) {
    orderStatus.value = normalizedOrderStatus
  }

  const nextExpireTime = String(payload?.payExpireTime || '').trim()
  if (nextExpireTime) expireTime.value = nextExpireTime

  const serverNow = Date.parse(String(payload?.serverTime || '').trim())
  if (Number.isFinite(serverNow)) serverTimeOffsetMs.value = serverNow - Date.now()

  syncCountdown()
  ensureCountdownTimer()
}

const consumePaymentBootstrap = (orderNo: string): PaymentPageBootstrap | null => {
  const cached = uni.getStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY)
  if (!cached || typeof cached !== 'object') return null

  const payload = cached as Partial<PaymentPageBootstrap>
  const cachedOrderNo = String(payload?.orderNo || '').trim()
  if (!cachedOrderNo || cachedOrderNo !== orderNo) return null

  uni.removeStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY)
  return payload as PaymentPageBootstrap
}

const submitAlipayPayForm = (payFormHtml: string): boolean => {
  const html = String(payFormHtml || '').trim()
  if (!html || typeof document === 'undefined') return false
  try {
    const container = document.createElement('div')
    container.style.display = 'none'
    container.innerHTML = html
    const form = container.querySelector('form') as { submit?: () => void } | null
    if (!form || typeof form.submit !== 'function') return false
    document.body.appendChild(container)
    form.submit()
    return true
  } catch {
    return false
  }
}

const loadOrderDetailFallback = async () => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo) return

  try {
    const res = await getOrderDetail(orderNo)
    const normalizedAmount = Number(res.data?.payAmount)
    if (Number.isFinite(normalizedAmount) && normalizedAmount >= 0) orderPayAmount.value = normalizedAmount

    const normalizedOrderStatus = Number(res.data?.status)
    if (
      normalizedOrderStatus === ORDER_STATUS.PENDING_SHIPMENT ||
      normalizedOrderStatus === ORDER_STATUS.PENDING_RECEIPT ||
      normalizedOrderStatus === ORDER_STATUS.COMPLETED ||
      normalizedOrderStatus === ORDER_STATUS.CANCELLED ||
      normalizedOrderStatus === ORDER_STATUS.PENDING_PAYMENT ||
      normalizedOrderStatus === ORDER_STATUS.PAID
    ) {
      orderStatus.value = normalizedOrderStatus
    }

    const nextExpireTime = String(res.data?.payExpireTime || '').trim()
    if (nextExpireTime) expireTime.value = nextExpireTime

    const serverNow = Date.parse(String(res.data?.serverTime || '').trim())
    if (Number.isFinite(serverNow)) serverTimeOffsetMs.value = serverNow - Date.now()

    syncCountdown()
    ensureCountdownTimer()
  } catch {
    // 兜底失败时静默处理
  }
}

const initializePage = async () => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo) {
    toast('订单编号缺失')
    return
  }

  const bootstrap = consumePaymentBootstrap(orderNo)
  if (bootstrap) {
    applyPaymentBootstrap(bootstrap)
    return
  }

  await loadOrderDetailFallback()
}

const selectChannel = (item: PaymentChannelOption) => {
  if (!item.enabled) {
    toast('当前版本暂未开放该支付渠道')
    return
  }
  selectedChannel.value = item.code
}

const handleBack = () => {
  if (props.embed) {
    emit('close')
    return
  }
  navigateBackOrReLaunch(buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderNo: normalizedOrderNo.value }))
}

const handleOpenCancel = () => {
  if (!canCancel.value) return
  cancelSheetOpen.value = true
}

const closeCancelSheet = () => {
  if (cancelLoading.value) return
  cancelSheetOpen.value = false
}

const redirectAfterCancel = () => {
  if (props.embed) {
    emit('cancelled', normalizedOrderNo.value)
    return
  }
  uni.reLaunch({
    url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderTab: 'all' })
  })
}

const submitCancel = async (payload: { restoreCart: boolean }) => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo || cancelLoading.value) return

  cancelLoading.value = true
  try {
    await cancelOrder(orderNo, payload.restoreCart ? 1 : 0)
    await cart.syncFromServer({ pageNum: 1, pageSize: 20, preservePending: false })
    cancelSheetOpen.value = false
    redirectAfterCancel()
  } catch {
    toast('取消订单失败，请重试')
  } finally {
    cancelLoading.value = false
  }
}

const handlePay = async () => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo) {
    toast('订单编号缺失')
    return
  }
  if (processing.value || cancelLoading.value || paid.value) return
  if (!canPayOrder.value) {
    toast('当前订单状态不可支付')
    return
  }
  if (isClosedOrExpired.value) {
    toast('支付已过期，请重新下单')
    return
  }

  processing.value = true
  try {
    const createRes = await createPayment({
      orderNo,
      payChannel: selectedChannel.value
    })
    if (createRes.data) applyPaymentPayload(createRes.data as Record<string, any>)

    if (paymentStatus.value === PAYMENT_STATUS.CLOSED || paymentStatus.value === PAYMENT_STATUS.FAILED) {
      toast('支付单状态异常，请重试')
      return
    }

    const normalizedNo = String(paymentNo.value || '').trim()
    if (!normalizedNo) {
      toast('支付单创建失败，请重试')
      return
    }

    const payRes = await payPayment(normalizedNo, selectedChannel.value)
    if (payRes.data) applyPaymentPayload(payRes.data as Record<string, any>)

    if (selectedChannel.value === PAY_CHANNEL.ALIPAY) {
      const payForm = normalizePayForm((payRes.data || {}) as Record<string, any>)
      if (!payForm) {
        toast('支付宝参数缺失，请重试')
        return
      }
      if (!submitAlipayPayForm(payForm)) {
        toast('当前环境暂不支持拉起支付宝，请在浏览器中重试')
        return
      }
      return
    }

    if (!paid.value) {
      toast(statusText.value || '支付未成功，请重试')
      return
    }

    toastSuccess('支付成功')

    if (props.embed) {
      emit('success', orderNo)
      return
    }

    if (PAYMENT_SUCCESS_POLICY.pageTarget === 'list') {
      uni.reLaunch({
        url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderTab: PAYMENT_SUCCESS_POLICY.pageListTab })
      })
      return
    }

    uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderNo }) })
  } catch {
    toast('支付失败，请重试')
  } finally {
    processing.value = false
  }
}

onMounted(() => {
  void initializePage()
})

onUnmounted(() => {
  stopCountdownTimer()
})
</script>

<style lang="scss" scoped>
.payment-view {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $theme-gray-50;
  overflow: hidden;
}

.payment-scroll {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.payment-content {
  padding: 24rpx 32rpx;
  padding-bottom: calc(228rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.payment-actions {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.section {
  margin-bottom: 24rpx;
}

.amount-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24rpx;
}

.timer-chip {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
  background: $theme-black;
}

.timer-text {
  font-size: 18rpx;
  color: #fff;
}

.amount-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.amount-label {
  font-size: 20rpx;
  color: $theme-gray-400;
}

.amount-value {
  margin-top: 8rpx;
  font-size: 48rpx;
  line-height: 1.1;
  color: $theme-gray-900;
  @include app-price-text;
}

.status-text {
  margin-top: 10rpx;
  font-size: 20rpx;
  color: $theme-gray-500;
}

.channel-card {
  overflow: hidden;
}

.channel-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  padding: 24rpx;
  border-bottom: 1rpx solid $theme-gray-100;
}

.channel-item:last-child {
  border-bottom: 0;
}

.channel-item.active {
  background: $theme-gray-50;
}

.channel-item.disabled {
  opacity: 0.55;
}

.channel-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.channel-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: var(--app-radius-pill);
  background: $theme-gray-100;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.channel-icon.active {
  background: $theme-black;
}

.channel-meta {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.channel-name {
  font-size: 22rpx;
  font-weight: 600;
  color: $theme-gray-800;
}

.channel-tip {
  font-size: 18rpx;
  color: $theme-gray-400;
}
</style>
