<template>
  <view class="cart-view">
    <BasePagingView
      ref="paging"
      v-model="pagingList"
      topOffset="0px"
      :top-offset-animated="false"
      :auto="false"
      :hide-empty-view="true"
      :fixed="false"
      :default-page-size="PAGE_SIZE"
      @query="queryCart"
      class="cart-paging"
    >
      <view class="cart-content">
        <view v-if="loaded && visibleItems.length === 0" class="empty">
          <text class="empty-title">My Bag</text>
          <text class="empty-desc">购物车是空的，去挑点喜欢的吧。</text>
        </view>

        <view v-else class="cart-list">
          <BaseCard
            v-for="item in visibleItems"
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

            <view class="img-box" @click="openDetail(item)">
              <image :src="item.pic" class="img" mode="aspectFill" />
            </view>

            <view class="info" @click="openDetail(item)">
              <text class="name">{{ item.name }}</text>
              <text class="meta">{{ formatMeta(item) }}</text>
              <view class="bottom-row" @click.stop>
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
              @click="handleRemoveItem(item.key)"
            >
              <AppIcon name="x" :size="16" color="#9ca3af" />
            </BaseIconButton>
          </BaseCard>
        </view>
      </view>
    </BasePagingView>

    <BaseActionBar
      v-if="cart.totalItems.value > 0"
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
        <text class="select-all-text">全选</text>
      </BasePressable>

      <view class="total">
        <text class="total-label">总计</text>
        <text class="total-value">￥{{ totalText }}</text>
      </view>

      <BaseButton
        variant="primary"
        :disabled="cart.selectedCount.value === 0"
        :custom-style="{ flex: '1', height: '80rpx', borderRadius: '40rpx' }"
        :label-style="{ fontSize: '22rpx', letterSpacing: '0.2em', textTransform: 'uppercase' }"
        @click="handleCheckout"
      >
        结算 ({{ cart.selectedCount.value }})
      </BaseButton>
    </BaseActionBar>

    <ProductDetailView
      :visible="showDetail"
      :product="detailProduct"
      :recommend-products="recommendProducts"
      @close="showDetail = false"
      @add-to-cart="handleAddToCart"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { ProductDetail, RecommendProduct } from '@/api/product.types'
import { getProductDetail } from '@/api/product.api'
import { createProductDetailPreview } from '@/api/product.mapper'
import { mockRecommendProducts } from '@/api/product.mock'
import type { CartItem } from '@/stores/cart'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import BasePagingView from '@/components/base/BasePagingView.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import { buildUrl, checkLogin } from '@/utils/auth'
import { toast, toastSuccess } from '@/utils/feedback'

const cart = useCartStore()
const user = useUserStore()
const paging = ref<any>(null)
const pagingList = ref<CartItem[]>([])
const loaded = ref(false)
const PAGE_SIZE = 3

const visibleItems = computed(() => pagingList.value)

const emit = defineEmits<{
  (e: 'checkout'): void
}>()

const requestReload = async (clearList: boolean = false) => {
  loaded.value = false
  if (clearList) pagingList.value = []
  await paging.value?.reload?.()
}

onMounted(() => {
  void requestReload(true)
})

watch(
  () => user.isLoggedIn.value,
  () => {
    void requestReload(true)
  }
)

const queryCart = async (pageNo: number, pageSize: number) => {
  const result = await cart.syncFromServer({
    pageNum: pageNo,
    pageSize,
    preservePending: pageNo === 1
  })
  const list = Array.isArray(result?.list) ? result.list : []
  const total = Number(result?.total ?? list.length)
  loaded.value = true
  await paging.value?.completeByTotal?.(list, Number.isFinite(total) && total >= 0 ? total : list.length)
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

const showDetail = ref(false)
const detailProduct = ref<ProductDetail>({
  id: 0,
  name: '',
  price: 0,
  images: [],
  description: '',
  categoryName: '',
  specs: [],
  sizes: [],
  params: {},
  detailSections: [],
  rating: 4.9,
  reviewCount: 0
})
const recommendProducts = ref<RecommendProduct[]>(mockRecommendProducts)

const openDetail = async (item: CartItem) => {
  if (!item?.spuId) return
  showDetail.value = true
  detailProduct.value = createProductDetailPreview({
    spuId: item.spuId,
    name: item.name,
    minPrice: item.price,
    pic: item.pic
  })
  try {
    const res = await getProductDetail(item.spuId)
    if (res.data) {
      const { convertToProductDetail } = await import('@/api/product.mapper')
      detailProduct.value = convertToProductDetail(res.data)
    }
  } catch {
    toast('加载失败')
  }
}

const handleAddToCart = async (payload: { product: ProductDetail; spec: string; size: string; qty: number }) => {
  await cart.addFromProductDetail(payload)
  toastSuccess('已加入购物车')
  await requestReload(true)
}

const handleRemoveItem = async (key: string) => {
  await cart.removeItem(key)
  await requestReload(true)
}

const handleCheckout = () => {
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Cart', overlay: 'checkout' })
  if (!checkLogin({ redirectUrl })) return
  emit('checkout')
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
  flex: 1;
  height: 100%;
  min-height: 0;
}

.cart-content {
  padding: 24rpx 32rpx calc(112rpx + var(--app-tabbar-height) + var(--app-bottom-gap));
  box-sizing: border-box;
}

.empty {
  padding-top: 40rpx;
  text-align: center;
}

.empty-title {
  font-family: $theme-font-sans;
  font-size: 44rpx;
  font-style: normal;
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
  align-self: center;
  padding-top: 0;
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
