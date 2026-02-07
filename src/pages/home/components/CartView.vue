<template>
  <view class="cart-view">
    <BasePagingView
      ref="paging"
      v-model="pagingList"
      topOffset="calc(var(--app-header-height) + 24rpx)"
      :top-offset-animated="false"
      :refresher-enabled="true"
      :loading-more-enabled="false"
      :auto="false"
      :hide-empty-view="true"
      @onRefresh="onRefresh"
      class="cart-paging"
    >

      <view v-if="cart.items.value.length === 0" class="empty">
        <text class="empty-title">My Bag</text>
        <text class="empty-desc">购物车是空的，去挑点喜欢的吧。</text>
      </view>

      <view v-else class="cart-list">
        <BaseCard
          v-for="item in cart.items.value"
          :key="item.key"
          class="cart-item"
          :class="{ 'is-unselected': !item.selected }"
          padding="24rpx"
          border="var(--app-border-card)"
          shadow="var(--app-shadow-md)"
        >
          <BasePressable class="check-wrap" :pressed-scale="0.98" @click="cart.toggleSelected(item.key)">
            <view class="check" :class="{ checked: item.selected }">
              <AppIcon v-if="item.selected" name="check" :size="14" color="#fff" />
            </view>
          </BasePressable>

          <view class="img-box">
            <image :src="item.pic" class="img" mode="aspectFill" />
          </view>

          <view class="info">
            <text class="name">{{ item.name }}</text>
            <text class="meta">{{ formatMeta(item) }}</text>
            <view class="bottom-row">
              <text class="price">￥{{ formatPrice(item.price) }}</text>

              <view class="qty-stepper">
                <BasePressable
                  class="qty-btn"
                  :disabled="item.qty <= 1"
                  :pressed-scale="0.96"
                  pressed-bg-color="var(--app-field-bg)"
                  @click="cart.decQty(item.key)"
                >
                  <AppIcon name="minus" :size="14" color="#4b5563" />
                </BasePressable>
                <text class="qty-value">{{ item.qty }}</text>
                <BasePressable
                  class="qty-btn"
                  :pressed-scale="0.96"
                  pressed-bg-color="var(--app-field-bg)"
                  @click="cart.incQty(item.key)"
                >
                  <AppIcon name="plus" :size="14" color="#4b5563" />
                </BasePressable>
              </view>
            </view>
          </view>

          <BaseIconButton
          class="remove"
          size="32px"
          radius="var(--app-radius-pill)"
          bg-color="transparent"
          active-bg-color="var(--app-press-bg-strong)"
          @click="cart.removeItem(item.key)"
        >
            <AppIcon name="x" :size="16" color="#9ca3af" />
          </BaseIconButton>
        </BaseCard>
      </view>
    </BasePagingView>

    <BaseActionBar
      v-if="cart.items.value.length > 0"
      fixed
      density="compact"
      mode="glass"
      :safe-bottom="false"
      fixed-bottom="var(--app-tabbar-height)"
      class="cart-footer"
    >
      <BasePressable class="select-all" :pressed-scale="0.98" @click="toggleAll">
        <view class="check" :class="{ checked: cart.allSelected.value }">
          <AppIcon v-if="cart.allSelected.value" name="check" :size="14" color="#fff" />
        </view>
        <text class="select-all-text">ALL</text>
      </BasePressable>

      <view class="total">
        <text class="total-label">TOTAL</text>
        <text class="total-value">￥{{ totalText }}</text>
      </view>

      <BaseButton
        variant="primary"
        :disabled="cart.selectedCount.value === 0"
        :custom-style="{ flex: '1', height: '80rpx', borderRadius: '40rpx' }"
        :label-style="{ fontSize: '22rpx', letterSpacing: '0.2em', textTransform: 'uppercase' }"
        @click="handleCheckout"
      >
        Checkout ({{ cart.selectedCount.value }})
      </BaseButton>
    </BaseActionBar>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import type { CartItem } from '@/stores/cart'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import BasePagingView from '@/components/base/BasePagingView.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth'

const cart = useCartStore()
const user = useUserStore()
const paging = ref<any>(null)
const pagingList = ref<number[]>([])

const syncPagingList = () => {
  const len = cart.items.value.length
  pagingList.value = len > 0 ? Array.from({ length: len }, (_, i) => i) : []
}

const emit = defineEmits<{
  (e: 'checkout'): void
}>()

onMounted(() => {
  if (user.isLoggedIn.value) {
    cart.syncFromServer()
  }
})

watch(
  () => cart.items.value.length,
  () => syncPagingList(),
  { immediate: true }
)

const onRefresh = async () => {
  if (user.isLoggedIn.value) {
    await cart.syncFromServer()
  }
  syncPagingList()
  paging.value?.complete?.(pagingList.value)
}

const formatPrice = (value: number) => {
  const n = Number(value || 0)
  if (!Number.isFinite(n)) return '0'
  return Number.isInteger(n) ? String(n) : n.toFixed(2)
}

const formatMeta = (item: CartItem) => {
  const parts = [item.spec, item.size].map((v) => String(v || '').trim()).filter(Boolean)
  return parts.length ? parts.join(' / ') : '默认规格'
}

const totalText = computed(() => {
  const v = Number(cart.selectedTotal.value || 0)
  return v.toFixed(2)
})

const toggleAll = () => {
  cart.setAllSelected(!cart.allSelected.value)
}

const handleCheckout = () => {
  const isStandalone = isIOSStandaloneWebApp()
  const redirectUrl = isStandalone
    ? buildUrl('/pages/home/index', { tab: 'Cart', overlay: 'checkout' })
    : buildUrl('/pages/order/checkout')
  if (!checkLogin({ redirectUrl })) return

  if (isStandalone) {
    emit('checkout')
    return
  }

  uni.navigateTo({ url: '/pages/order/checkout' })
}
</script>

<style lang="scss" scoped>
.cart-view {
  height: 100%;
  width: 100%;
  background: $theme-gray-50;
  position: relative;
}

.cart-paging {
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  padding: 0 32rpx;
  padding-bottom: calc(240rpx + var(--app-tabbar-height));
}

.empty {
  padding-top: 40rpx;
  text-align: center;
}

.empty-title {
  font-family: $theme-font-serif;
  font-size: 44rpx;
  font-style: italic;
  color: $theme-black;
  display: block;
  margin-bottom: 12rpx;
}

.empty-desc {
  font-size: 24rpx;
  color: $theme-gray-500;
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.cart-item {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.cart-item.is-unselected {
  opacity: 0.55;
}

.check-wrap {
  padding-top: 10rpx;
}

.check {
  width: 36rpx;
  height: 36rpx;
  border-radius: var(--app-radius-xs);
  border: 1rpx solid $theme-gray-300;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;

  &.checked {
    background: #000;
    border-color: #000;
  }
}

.img-box {
  width: 140rpx;
  height: 168rpx;
  background: $theme-gray-100;
  overflow: hidden;
  border-radius: var(--app-radius-sm);
  flex-shrink: 0;
}

.img {
  width: 100%;
  height: 100%;
  mix-blend-mode: multiply;
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.name {
  font-size: 24rpx;
  font-weight: 700;
  color: $theme-black;
  letter-spacing: 0.04em;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.meta {
  font-size: 18rpx;
  color: $theme-gray-400;
  text-transform: uppercase;
  letter-spacing: 0.16em;
}

.bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 6rpx;
}

.price {
  @include app-price-text;
  font-size: 30rpx;
  font-weight: 700;
  color: $theme-black;
}

.qty-stepper {
  display: flex;
  align-items: center;
  height: 56rpx;
  border: 1rpx solid $theme-gray-200;
  border-radius: var(--app-radius-sm);
  overflow: hidden;
  background: $app-surface;
  flex-shrink: 0;
}

.qty-btn {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-value {
  width: 64rpx;
  text-align: center;
  font-size: 22rpx;
  font-weight: 700;
  color: $theme-black;
}

.remove {
  margin-top: 2rpx;
}

.cart-footer {
  box-shadow: var(--app-shadow-actionbar);
}

.select-all {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.select-all-text {
  font-size: 20rpx;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: $theme-black;
}

.total {
  display: flex;
  flex-direction: column;
  gap: 2rpx;
  min-width: 140rpx;
}

.total-label {
  font-size: 18rpx;
  color: $theme-gray-500;
  letter-spacing: 0.12em;
}

.total-value {
  @include app-price-text;
  font-size: 34rpx;
  font-weight: 700;
  color: $theme-black;
}
</style>
