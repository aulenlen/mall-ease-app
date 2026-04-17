<template>
  <view class="checkout-page">
    <BaseNavBar title="确认订单" @back="handleBack" />

    <scroll-view :scroll-y="verticalScrollEnabled" class="checkout-scroll" :show-scrollbar="false">
      <view class="checkout-content">
        <BaseCard class="section" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
          <view class="section-head">
            <view class="section-title">
              <AppIcon name="map-pin" :size="16" color="#111827" />
              <text class="section-title-text">收货地址</text>
            </view>
            <BasePressable v-if="address" class="section-action" :pressed-scale="0.98" @click="handleEditAddress">
              <text class="section-action-text">修改</text>
            </BasePressable>
          </view>

          <BasePressable v-if="!address" :pressed-scale="0.98" @click="handleEditAddress">
            <view class="address-empty">
              <text class="address-empty-text">点击添加收货地址</text>
            </view>
          </BasePressable>

          <view v-else class="address-body">
            <text class="address-name">
              {{ address.name }}
              <text class="address-phone">{{ maskedPhone }}</text>
            </text>
            <text class="address-detail">{{ address.fullAddress }}</text>
          </view>
        </BaseCard>

        <BaseCard class="section" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
          <view class="section-head">
            <view class="section-title">
              <AppIcon name="package" :size="16" color="#111827" />
              <text class="section-title-text">订单清单</text>
            </view>
            <text class="section-count">{{ selectedCountText }}</text>
          </view>

          <view v-if="orderItems.length === 0" class="order-empty">
            <text class="order-empty-text">暂无可提交的商品</text>
          </view>

          <view v-for="item in orderItems" :key="item.skuId" class="item">
            <BaseImage :src="item.skuPic" class="item-img" mode="aspectFill" radius-preset="thumb" />
            <view class="item-info">
              <view class="item-row">
                <text class="item-name">{{ item.spuName }}</text>
                <text class="item-price">￥{{ formatPrice(item.subtotal) }}</text>
              </view>
              <text class="item-meta">{{ item.meta }}</text>
              <text class="item-qty">x{{ item.quantity }}</text>
            </view>
          </view>
        </BaseCard>

        <BaseCard class="section" padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
          <view class="summary-row">
            <text class="summary-label">商品总额</text>
            <text class="summary-value">￥{{ formatPrice(totalAmount) }}</text>
          </view>
          <view class="summary-row">
            <text class="summary-label">运费</text>
            <text class="summary-value">￥{{ formatPrice(freightAmount) }}</text>
          </view>
          <view class="summary-row">
            <text class="summary-label">优惠</text>
            <text class="summary-value summary-discount">-￥{{ formatPrice(discountAmount) }}</text>
          </view>

          <view class="total-row">
            <text class="total-label">实付款</text>
            <text class="total-value">￥{{ formatPrice(payAmount) }}</text>
          </view>
        </BaseCard>
      </view>
    </scroll-view>

    <BaseActionBar fixed mode="solid" :safe-bottom="true" class="checkout-footer">
      <BaseButton
        :loading="isProcessing || pageLoading"
        :disabled="orderItems.length === 0 || isProcessing || pageLoading"
        :custom-style="{ flex: '1', height: '84rpx', borderRadius: '42rpx' }"
        :label-style="{ fontSize: '24rpx', letterSpacing: '0.04em' }"
        @click="handlePay"
      >
        {{ pageLoading ? '加载中...' : isProcessing ? processingText : submitButtonText }}
      </BaseButton>
    </BaseActionBar>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { getDefaultAddress } from '@/api/address.api'
import { convertToAddressModel, maskPhone, toOrderReceiverFields, type AddressModel } from '@/api/address.mapper'
import { getOrderConfirm, submitOrder } from '@/api/order.api'
import type { OrderConfirmModel, PaymentPageBootstrap } from '@/api/order.mapper'
import { PAYMENT_BOOTSTRAP_STORAGE_KEY } from '@/api/order.types'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { buildUrl, navigateBackOrReLaunch, openPage } from '@/utils/auth'
import { toast, toastSuccess } from '@/utils/feedback'
import { useCartStore } from '@/stores/cart'
import { useSwipeVerticalScrollEnabled } from '@/utils/swipeGesture'

const props = withDefaults(
  defineProps<{
    embed?: boolean
    confirmLoader?: () => Promise<{ data?: OrderConfirmModel | null }>
    submitHandler?: (payload: { address: AddressModel | null; confirmData: OrderConfirmModel | null }) => Promise<void> | void
    submitButtonText?: string
    processingText?: string
  }>(),
  {
    embed: false,
    submitButtonText: '提交订单',
    processingText: '提交中...'
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'success', orderNo: string): void
  (e: 'open-address'): void
}>()

const cart = useCartStore()
const address = ref<AddressModel | null>(null)
const confirmData = ref<OrderConfirmModel | null>(null)
const pageLoading = ref(false)
const isProcessing = ref(false)
const verticalScrollEnabled = useSwipeVerticalScrollEnabled()

const orderItems = computed(() => confirmData.value?.items || [])
const selectedCountText = computed(() => {
  const count = orderItems.value.reduce((sum, item) => sum + item.quantity, 0)
  return `共 ${count} 件`
})
const totalAmount = computed(() => confirmData.value?.totalAmount ?? cart.selectedTotal.value ?? 0)
const freightAmount = computed(() => confirmData.value?.freightAmount ?? 0)
const discountAmount = computed(() => confirmData.value?.discountAmount ?? 0)
const payAmount = computed(() => confirmData.value?.payAmount ?? totalAmount.value)
const maskedPhone = computed(() => (address.value ? maskPhone(address.value.phone) : ''))

const formatPrice = (value: number) => {
  const n = Number(value || 0)
  if (!Number.isFinite(n)) return '0.00'
  return n.toFixed(2)
}

const cacheSubmitOrderBootstrap = (payload: PaymentPageBootstrap) => {
  const orderNo = String(payload?.orderNo || '').trim()
  if (!orderNo) return
  uni.setStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY, payload)
}

const handleEditAddress = () => {
  if (props.embed) {
    emit('open-address')
    return
  }

  openPage({
    pageUrl: buildUrl('/pages/address/list', { mode: 'select' }),
    standaloneUrl: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-list', mode: 'select' })
  })
}

const handleBack = () => {
  if (props.embed) {
    emit('close')
    return
  }

  navigateBackOrReLaunch(buildUrl('/pages/home/index', { tab: 'Cart' }))
}

const loadDefaultAddress = async () => {
  try {
    const res = await getDefaultAddress()
    if (res.data) address.value = convertToAddressModel(res.data)
  } catch {
    // 没有默认地址时静默处理
  }
}

const loadConfirmData = async () => {
  pageLoading.value = true
  try {
    const res = props.confirmLoader ? await props.confirmLoader() : await getOrderConfirm()
    if (res.data) confirmData.value = res.data
    await loadDefaultAddress()
  } catch {
    toast('加载订单信息失败')
  } finally {
    pageLoading.value = false
  }
}

const handlePay = async () => {
  if (isProcessing.value) return

  if (!address.value) {
    toast('请选择收货地址')
    return
  }

  if (!confirmData.value?.requestId) {
    toast('订单信息异常，请重试')
    return
  }

  isProcessing.value = true
  try {
    if (props.submitHandler) {
      await props.submitHandler({ address: address.value, confirmData: confirmData.value })
      return
    }

    const res = await submitOrder({
      requestId: confirmData.value.requestId,
      ...toOrderReceiverFields(address.value)
    })

    const submitResult = res.data
    const orderNo = String(submitResult?.orderNo || '').trim()
    if (!submitResult || !orderNo) {
      toast('订单编号缺失，请重试')
      return
    }

    cacheSubmitOrderBootstrap(submitResult)
    toastSuccess('下单成功，请完成支付')

    if (props.embed) {
      emit('success', orderNo)
      return
    }

    openPage({
      pageUrl: buildUrl('/pages/order/payment', { orderNo }),
      standaloneUrl: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo }),
      checkAuth: false,
      replace: true
    })
  } catch {
    toast('提交订单失败，请重试')
  } finally {
    isProcessing.value = false
  }
}

const setAddress = (addr: AddressModel) => {
  address.value = addr
}

defineExpose({ setAddress, reload: loadConfirmData })

onMounted(() => {
  void loadConfirmData()
})
</script>

<style lang="scss" scoped>
.checkout-page {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $theme-gray-50;
  overflow: hidden;
}

.checkout-scroll {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.checkout-content {
  padding: 24rpx 32rpx;
  padding-bottom: calc(228rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.section {
  margin-bottom: 24rpx;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.section-title-text {
  font-size: 22rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.section-count {
  font-size: 20rpx;
  color: $theme-gray-400;
}

.section-action-text {
  font-size: 20rpx;
  font-weight: 600;
  color: $theme-gray-600;
}

.address-empty {
  padding: 32rpx 0;
  text-align: center;
}

.address-empty-text {
  font-size: 22rpx;
  color: $theme-gray-400;
}

.address-body {
  padding-left: 24rpx;
  border-left: 2rpx solid rgba(17, 24, 39, 0.06);
}

.address-name {
  font-size: 26rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.address-phone {
  margin-left: 12rpx;
  font-size: 20rpx;
  font-weight: 400;
  color: $theme-gray-400;
}

.address-detail {
  display: block;
  margin-top: 12rpx;
  font-size: 22rpx;
  line-height: 1.7;
  color: $theme-gray-500;
  white-space: pre-line;
}

.order-empty {
  padding: 24rpx 0 8rpx;
  text-align: center;
}

.order-empty-text {
  font-size: 22rpx;
  color: $theme-gray-400;
}

.item {
  display: flex;
  gap: 20rpx;
  margin-bottom: 24rpx;
}

.item:last-child {
  margin-bottom: 0;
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
  font-size: 26rpx;
  font-weight: 700;
  color: $theme-gray-900;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-price {
  flex-shrink: 0;
  @include app-price-text;
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.item-meta {
  display: block;
  margin-top: 8rpx;
  font-size: 20rpx;
  color: $theme-gray-400;
}

.item-qty {
  display: block;
  margin-top: 8rpx;
  font-size: 20rpx;
  color: $theme-gray-500;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  font-size: 22rpx;
  color: $theme-gray-500;
  margin-bottom: 12rpx;
}

.summary-row:last-child {
  margin-bottom: 0;
}

.summary-value {
  @include app-price-text;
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
  font-size: 26rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.total-value {
  @include app-price-text;
  font-size: 36rpx;
  font-weight: 700;
  color: $theme-gray-900;
}
</style>
