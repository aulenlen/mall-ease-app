<template>
  <view class="payment-view">
    <BaseNavBar title="支付收银台" @back="handleBack" />

    <scroll-view :scroll-y="verticalScrollEnabled" class="payment-scroll" :show-scrollbar="false">
      <view class="payment-content">
        <BaseCard class="section amount-card" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
          <view class="timer-chip">
            <AppIcon name="smartphone" :size="14" color="#ffffff" />
            <text class="timer-text">支付剩余时间 14:59</text>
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
            :disabled="processing"
            :pressed-scale="item.enabled ? 0.98 : 1"
            pressed-bg-color="var(--app-press-bg-soft)"
            @click="selectChannel(item)"
          >
            <view class="channel-left">
              <view class="channel-icon" :class="{ active: selectedChannel === item.code }">
                <AppIcon :name="getChannelIcon(item.key)" :size="18" :color="selectedChannel === item.code ? '#ffffff' : '#6b7280'" />
              </view>
              <view class="channel-meta">
                <text class="channel-name">{{ item.label }}</text>
                <text v-if="!item.enabled" class="channel-tip">暂未开放</text>
              </view>
            </view>
            <AppIcon
              v-if="selectedChannel === item.code"
              name="check"
              :size="16"
              color="#111827"
            />
          </BasePressable>
        </BaseCard>
      </view>
    </scroll-view>

    <BaseActionBar fixed mode="solid" :safe-bottom="true">
      <BaseButton
        :loading="processing || statusLoading"
        :disabled="processing || statusLoading || paid || !normalizedOrderNo"
        :custom-style="{ flex: '1', height: '96rpx', borderRadius: '0' }"
        :label-style="{ letterSpacing: '0.14em' }"
        @click="handlePay"
      >
        {{ buttonText }}
      </BaseButton>
    </BaseActionBar>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getOrderDetail } from '@/api/order.api'
import { createPayment, getPaymentStatus, payPayment } from '@/api/payment.api'
import {
  getPaymentChannelOptions,
  normalizePayForm,
  getPaymentStatusText,
  isPaymentSuccess,
  normalizePaymentNo,
  normalizePaymentStatus,
  type PaymentChannelKey,
  type PaymentChannelOption
} from '@/api/payment.mapper'
import { PAY_CHANNEL, PAYMENT_STATUS, type PayChannel, type PaymentStatus } from '@/api/payment.types'
import { PAYMENT_SUCCESS_POLICY } from '@/pages/order/payment.config'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { buildUrl, navigateBackOrReLaunch } from '@/utils/auth'
import { toast, toastSuccess } from '@/utils/feedback'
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
}>()

const channels = getPaymentChannelOptions()
const defaultChannel = channels.find((item) => item.enabled)?.code ?? channels[0]?.code ?? PAY_CHANNEL.MOCK
const selectedChannel = ref<PayChannel>(defaultChannel)
const statusLoading = ref(false)
const processing = ref(false)
const payAmount = ref<number | null>(null)
const orderPayAmount = ref<number | null>(null)
const paymentNo = ref('')
const status = ref<PaymentStatus | undefined>(undefined)
const verticalScrollEnabled = useSwipeVerticalScrollEnabled()

const normalizedOrderNo = computed(() => String(props.orderNo || '').trim())
const resolvedPayAmount = computed(() => {
  if (payAmount.value !== null) return payAmount.value
  if (orderPayAmount.value !== null) return orderPayAmount.value
  return 0
})
const amountText = computed(() => {
  const n = Number(resolvedPayAmount.value || 0)
  if (!Number.isFinite(n)) return '0.00'
  return n.toFixed(2)
})
const statusText = computed(() => getPaymentStatusText(status.value))
const paid = computed(() => isPaymentSuccess(status.value))

const buttonText = computed(() => {
  if (statusLoading.value) return '加载中...'
  if (processing.value) return '支付中...'
  if (paid.value) return '已支付'
  return `确认支付 ￥${amountText.value}`
})

const getChannelIcon = (key: PaymentChannelKey) => {
  if (key === 'alipay') return 'wallet'
  if (key === 'wechat') return 'smartphone'
  return 'check'
}

const applyPaymentPayload = (payload: Record<string, any>) => {
  const no = normalizePaymentNo(payload)
  if (no) paymentNo.value = no

  const nextStatus = normalizePaymentStatus(payload)
  if (nextStatus) status.value = nextStatus

  const amount = Number(payload?.payAmount ?? payload?.amount)
  if (Number.isFinite(amount) && amount >= 0) payAmount.value = amount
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

const loadStatus = async () => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo) return

  statusLoading.value = true
  try {
    const res = await getPaymentStatus(orderNo)
    if (res.data) {
      applyPaymentPayload(res.data as Record<string, any>)
    }
  } catch {
    // 新订单可能尚未创建支付单，忽略此错误
  } finally {
    statusLoading.value = false
  }
}

const loadOrderAmountFallback = async () => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo || payAmount.value !== null) return

  try {
    const res = await getOrderDetail(orderNo)
    const amount = Number(res.data?.payAmount)
    if (Number.isFinite(amount) && amount >= 0) {
      orderPayAmount.value = amount
    }
  } catch {
    // ignore
  }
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

  const orderNo = normalizedOrderNo.value
  navigateBackOrReLaunch(buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderNo }))
}

const handlePay = async () => {
  const orderNo = normalizedOrderNo.value
  if (!orderNo) {
    toast('订单编号缺失')
    return
  }
  if (processing.value || statusLoading.value) return
  if (paid.value) return

  processing.value = true
  try {
    const createRes = await createPayment({
      orderNo,
      payChannel: selectedChannel.value
    })
    if (createRes.data) {
      applyPaymentPayload(createRes.data as Record<string, any>)
    }

    if (status.value === PAYMENT_STATUS.CLOSED || status.value === PAYMENT_STATUS.FAILED) {
      toast('支付单状态异常，请重试')
      return
    }

    const no = String(paymentNo.value || '').trim()
    if (!no) {
      toast('支付单创建失败，请重试')
      return
    }

    const payRes = await payPayment(no, selectedChannel.value)
    if (payRes.data) {
      applyPaymentPayload(payRes.data as Record<string, any>)
    }

    if (selectedChannel.value === PAY_CHANNEL.ALIPAY) {
      const payForm = normalizePayForm((payRes.data || {}) as Record<string, any>)
      if (!payForm) {
        toast('支付宝支付参数缺失，请重试')
        return
      }
      if (!submitAlipayPayForm(payForm)) {
        toast('当前环境不支持拉起支付宝，请在 H5 浏览器中重试')
        return
      }
      return
    }

    if (!paid.value) {
      await loadStatus()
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
  if (!normalizedOrderNo.value) {
    toast('订单编号缺失')
    return
  }

  void (async () => {
    await loadStatus()
    await loadOrderAmountFallback()
  })()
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
  padding-bottom: calc(240rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.section {
  margin-bottom: 24rpx;
}

.amount-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28rpx;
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
  font-size: 20rpx;
  color: #fff;
  letter-spacing: 0.06em;
}

.amount-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.amount-label {
  font-size: 22rpx;
  color: $theme-gray-400;
}

.amount-value {
  margin-top: 8rpx;
  font-size: 64rpx;
  line-height: 1.1;
  color: $theme-gray-900;
  @include app-price-text;
}

.status-text {
  margin-top: 10rpx;
  font-size: 22rpx;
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
  padding: 28rpx 24rpx;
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
  width: 64rpx;
  height: 64rpx;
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
  font-size: 26rpx;
  color: $theme-gray-800;
}

.channel-tip {
  font-size: 20rpx;
  color: $theme-gray-400;
}
</style>
