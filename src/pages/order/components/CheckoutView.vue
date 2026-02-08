<template>
  <view class="checkout-page">
    <BaseNavBar title="确认订单" @back="handleBack" />

    <scroll-view scroll-y class="checkout-scroll" :show-scrollbar="false">
      <view class="checkout-content">
        <BaseCard
          class="section"
          padding="32rpx"
          border="var(--app-border-card)"
          shadow="var(--app-shadow-md)"
        >
          <view class="section-head">
            <view class="section-title">
              <AppIcon name="map-pin" :size="16" color="#111827" />
              <text class="section-title-text">收货地址</text>
            </view>
            <BasePressable class="section-action" :pressed-scale="0.98" @click="handleEditAddress">
              <text class="section-action-text">修改</text>
            </BasePressable>
          </view>

          <view class="address-body">
            <text class="address-name">
              {{ address.name }}
              <text class="address-phone">{{ maskedPhone }}</text>
            </text>
            <text class="address-detail">{{ address.province }} {{ address.city }} {{ address.district }} {{ address.detail }}</text>
          </view>
        </BaseCard>

        <BaseCard
          class="section"
          padding="32rpx"
          border="var(--app-border-card)"
          shadow="var(--app-shadow-md)"
        >
          <view class="section-head">
            <view class="section-title">
              <AppIcon name="package" :size="16" color="#111827" />
              <text class="section-title-text">订单清单</text>
            </view>
            <text class="section-count">{{ selectedCountText }}</text>
          </view>

          <view class="item" v-for="item in orderItems" :key="item.skuId">
            <image :src="item.skuPic" class="item-img" mode="aspectFill" />
            <view class="item-info">
              <view class="item-row">
                <text class="item-name">{{ item.spuName }}</text>
                <text class="item-price">￥{{ formatPrice(item.subtotal) }}</text>
              </view>
              <text class="item-meta">{{ formatMeta(item) }}</text>
              <text class="item-qty">数量: {{ item.quantity }}</text>
            </view>
          </view>
        </BaseCard>

        <BaseCard
          class="section"
          padding="32rpx"
          border="var(--app-border-card)"
          shadow="var(--app-shadow-md)"
        >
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
        :custom-style="{ flex: '1', height: '96rpx', borderRadius: '0' }"
        :label-style="{ letterSpacing: '0.2em', textTransform: 'uppercase' }"
        @click="handlePay"
      >
        {{ pageLoading ? '加载中...' : isProcessing ? '提交中...' : '提交订单' }}
      </BaseButton>
    </BaseActionBar>
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { CartItem } from '@/stores/cart'
import { useCartStore } from '@/stores/cart'
import { getOrderConfirm, submitOrder } from '@/api/order.api'
import type { OrderConfirmVO, OrderItemVO } from '@/api/order.types'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { toast, toastSuccess } from '@/utils/feedback'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'

const props = withDefaults(
  defineProps<{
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

const cart = useCartStore()

const address = ref({
  name: '张三',
  phone: '13800138000',
  province: '上海市',
  city: '上海市',
  district: '静安区',
  detail: '南京西路1266号恒隆广场2期15楼'
})

// 订单确认数据（来自后端）
const confirmData = ref<OrderConfirmVO | null>(null)
const pageLoading = ref(false)

// 优先使用后端返回的商品列表，否则降级到本地购物车
const orderItems = computed(() => confirmData.value?.items || [])
const selectedCountText = computed(() => {
  const count = orderItems.value.reduce((sum, i) => sum + i.quantity, 0)
  return `${count} 件`
})

// 金额信息
const totalAmount = computed(() => confirmData.value?.totalAmount || cart.selectedTotal.value)
const freightAmount = computed(() => confirmData.value?.freightAmount || 0)
const discountAmount = computed(() => confirmData.value?.discountAmount || 0)
const payAmount = computed(() => confirmData.value?.payAmount || totalAmount.value)

const isProcessing = ref(false)

const maskPhone = (phone: string) => {
  const raw = String(phone || '').trim()
  if (raw.length < 7) return raw
  return `${raw.slice(0, 3)}****${raw.slice(-4)}`
}

const maskedPhone = computed(() => maskPhone(address.value.phone))

const formatPrice = (value: number) => {
  const n = Number(value || 0)
  if (!Number.isFinite(n)) return '0.00'
  return n.toFixed(2)
}

const formatMeta = (item: OrderItemVO | CartItem) => {
  if ('skuAttrs' in item && item.skuAttrs) {
    return item.skuAttrs
  }
  if ('spec' in item || 'size' in item) {
    const parts = [(item as CartItem).spec, (item as CartItem).size]
      .map((v) => String(v || '').trim())
      .filter(Boolean)
    return parts.length ? parts.join(' / ') : '默认规格'
  }
  return '默认规格'
}

const handleEditAddress = () => {
  toast('地址功能暂未接入')
}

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
  uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Cart' }) })
}

/** 加载订单确认数据 */
const loadConfirmData = async () => {
  const cartItemIds = cart.selectedItems.value.map((i) => i.id).filter((id): id is number => !!id)
  if (cartItemIds.length === 0) {
    toast('请选择要结算的商品')
    return
  }

  pageLoading.value = true
  try {
    const res = await getOrderConfirm(cartItemIds)
    if (res.data) {
      confirmData.value = res.data
    }
  } catch {
    toast('加载订单信息失败')
  } finally {
    pageLoading.value = false
  }
}

const handlePay = async () => {
  if (isProcessing.value) return

  if (!address.value.name || !address.value.phone || !address.value.detail) {
    toast('请填写收货地址')
    return
  }

  if (!confirmData.value?.requestId) {
    toast('订单信息异常，请重试')
    return
  }

  isProcessing.value = true
  try {
    const res = await submitOrder({
      requestId: confirmData.value.requestId,
      receiverName: address.value.name,
      receiverPhone: address.value.phone,
      receiverProvince: address.value.province,
      receiverCity: address.value.city,
      receiverDistrict: address.value.district,
      receiverAddress: address.value.detail
    })

    if (res.data) {
      const orderNo = String(res.data || '').trim()
      if (!orderNo) {
        toast('订单编号缺失，请重试')
        return
      }

      await cart.removeSelected()
      toastSuccess('下单成功，请完成支付')

      if (props.embed) {
        emit('success', orderNo)
        return
      }

      const isStandalone = isIOSStandaloneWebApp()
      if (isStandalone) {
        uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo }) })
        return
      }

      uni.navigateTo({ url: buildUrl('/pages/order/payment', { orderNo }) })
    }
  } catch {
    toast('提交订单失败，请重试')
  } finally {
    isProcessing.value = false
  }
}

onMounted(() => {
  if (cart.selectedItems.value.length === 0) {
    toast('请选择要结算的商品')
    return
  }
  loadConfirmData()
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
  padding-bottom: calc(240rpx + var(--app-safe-bottom));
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
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: $theme-gray-900;
}

.section-count {
  font-size: 22rpx;
  color: $theme-gray-400;
}

.section-action-text {
  font-size: 20rpx;
  font-weight: 700;
  text-decoration: underline;
  text-decoration-color: rgba(0, 0, 0, 0.2);
  color: $theme-gray-700;
}

.address-body {
  padding-left: 28rpx;
  border-left: 2rpx solid rgba(0, 0, 0, 0.05);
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
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: $theme-gray-500;
  white-space: pre-line;
}

.item {
  display: flex;
  gap: 24rpx;
  margin-bottom: 28rpx;
}

.item:last-child {
  margin-bottom: 0;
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

.summary-row:last-child {
  margin-bottom: 0;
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
