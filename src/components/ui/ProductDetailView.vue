<template>
  <view
    v-if="visible"
    class="product-detail-view"
    :class="{ 'is-visible': isAnimating, 'is-gesture-tracking': isEdgeTracking }"
    :style="overlayStyle"
    @touchstart.stop="edgeSwipe.onTouchStart"
    @touchmove.stop="edgeSwipe.onTouchMove"
    @touchend.stop="edgeSwipe.onTouchEnd"
    @touchcancel.stop="edgeSwipe.onTouchEnd"
  >
    <scroll-view class="detail-content" :scroll-y="!isEdgeTracking" :scroll-top="scrollTop">
      <view class="gallery-section">
        <swiper class="product-swiper" :current="currentSlide" circular :autoplay="false" @change="onSwiperChange">
          <swiper-item v-for="(img, idx) in normalizedImages" :key="`${img}-${idx}`">
            <BaseImage class="product-image" :src="img" mode="aspectFill" radius-preset="none" />
          </swiper-item>
        </swiper>

        <view v-if="normalizedImages.length > 1" class="swiper-dots">
          <view
            v-for="(_, idx) in normalizedImages"
            :key="idx"
            class="dot"
            :class="{ active: idx === currentSlide }"
          />
        </view>
      </view>

      <view class="info-section">
        <view class="info-header">
          <view class="info-left">
            <text class="category-tag">{{ product.categoryName || '精选商品' }}</text>
            <text class="product-name">{{ product.name }}</text>
          </view>
          <view class="price-block">
            <text class="product-price">￥{{ priceText }}</text>
            <text
              class="product-price-origin"
              :class="{ 'product-price-origin--placeholder': !originalPriceText }"
            >
              {{ originalPriceText ? `￥${originalPriceText}` : '￥0.00' }}
            </text>
          </view>
        </view>

        <view class="meta-row">
          <view class="stars">
            <AppIcon v-for="i in 5" :key="i" name="star" :size="12" color="#facc15" />
          </view>
          <text class="rating-text">{{ ratingText }}</text>
        </view>

        <view v-if="stockText" class="stock-row">
          <text class="stock-label">库存</text>
          <text class="stock-value">{{ stockText }}</text>
        </view>

        <text class="product-desc">{{ product.description }}</text>

        <view v-if="showSkuEntry" class="divider" />

        <BasePressable
          v-if="showSkuEntry"
          class="sku-entry"
          :pressed-scale="1"
          pressed-bg-color="var(--app-press-bg-soft)"
          @click="openSkuSheet"
        >
          <view class="sku-entry__meta">
            <text class="sku-entry__label">已选</text>
            <text class="sku-entry__value">{{ selectedSummaryText }}</text>
          </view>
          <AppIcon name="chevron-right" :size="16" color="#9ca3af" />
        </BasePressable>

        <view class="divider" />

        <view class="accordion-section">
          <up-collapse :value="activeAccordion" accordion :border="false" @open="handleAccordionOpen" @close="handleAccordionClose">
            <up-collapse-item name="details" :border="false" :is-link="false" :clickable="true" :show-right="true">
              <template #title>
                <view class="accordion-header">
                  <text class="accordion-title">商品详情</text>
                </view>
              </template>
              <template #right-icon>
                <AppIcon
                  name="chevron-right"
                  :size="14"
                  :style="{ transform: activeAccordion === 'details' ? 'rotate(90deg)' : 'rotate(0)' }"
                />
              </template>
              <view class="accordion-content">
                <text>{{ detailText }}</text>
              </view>
            </up-collapse-item>

            <up-collapse-item name="shipping" :border="false" :is-link="false" :clickable="true" :show-right="true">
              <template #title>
                <view class="accordion-header">
                  <AppIcon name="briefcase" :size="14" />
                  <text class="accordion-title">发货与售后</text>
                </view>
              </template>
              <template #right-icon>
                <AppIcon
                  name="chevron-right"
                  :size="14"
                  :style="{ transform: activeAccordion === 'shipping' ? 'rotate(90deg)' : 'rotate(0)' }"
                />
              </template>
              <view class="accordion-content">
                <text>{{ serviceText }}</text>
              </view>
            </up-collapse-item>
          </up-collapse>
        </view>
      </view>

      <view class="graphic-section">
        <view class="section-divider">
          <view class="divider-line" />
          <text class="divider-text">图文详情</text>
          <view class="divider-line" />
        </view>

        <view v-for="(section, idx) in product.detailSections" :key="`${section.title}-${idx}`" class="detail-block">
          <view class="detail-image-container">
            <BaseImage class="detail-image" :src="section.img" mode="aspectFill" radius-preset="none" />
            <view class="image-overlay" />
            <view class="image-text">
              <text class="image-title">{{ section.title }}</text>
              <text class="image-desc">{{ section.text }}</text>
            </view>
          </view>

          <view v-if="idx % 2 === 0" class="story-block">
            <text class="story-title">穿搭灵感</text>
            <text class="story-text">用更轻松的方式整理日常搭配，让每一次出门都更自在。</text>
          </view>
        </view>

        <view v-if="paramsEntries.length" class="specs-table">
          <view class="specs-table-inner">
            <text class="specs-table-title">规格参数</text>
            <view class="specs-rows">
              <view v-for="([key, value]) in paramsEntries" :key="key" class="specs-row">
                <text class="specs-key">{{ key }}</text>
                <text class="specs-value">{{ value }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view v-if="recommendProducts.length" class="recommend-section">
        <text class="recommend-title">你可能喜欢</text>
        <scroll-view class="recommend-scroll" scroll-x>
          <view class="recommend-list">
            <view v-for="item in recommendProducts" :key="item.id" class="recommend-item">
              <BaseImage
                :src="item.image"
                mode="aspectFill"
                radius-preset="card"
                blend-mode="multiply"
                class="recommend-image-wrap"
              />
              <text class="recommend-name">{{ item.name }}</text>
              <text class="recommend-price">￥{{ formatPrice(item.price) }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </scroll-view>

    <BaseActionBar class="bottom-bar" density="compact">
      <view class="quick-actions">
        <BaseTextButton class="quick-action" @click="toggleFavorite">
          <AppIcon name="heart" :size="26" color="#111827" :fill="isFavorite" />
        </BaseTextButton>

        <BaseTextButton class="quick-action" @click="goToCart">
          <view class="cart-icon-wrap">
            <AppIcon name="shopping-bag" :size="28" color="#111827" />
            <view v-if="cart.totalItems.value > 0" class="cart-badge">
              <text class="cart-badge-text">{{ cart.totalItems.value > 99 ? '99+' : cart.totalItems.value }}</text>
            </view>
          </view>
        </BaseTextButton>
      </view>

      <view class="bar-divider" />

      <BaseButton
        variant="primary"
        :custom-style="{ flex: '1', height: '84rpx', borderRadius: '42rpx' }"
        :label-style="{ fontSize: '24rpx', letterSpacing: '0.04em' }"
        @click="handlePrimaryAction"
      >
        加入购物车
      </BaseButton>
    </BaseActionBar>

    <BaseSheet
      v-model:open="skuSheetOpen"
      placement="bottom"
      :max-height-ratio="0.82"
      :show-close="false"
    >
      <view class="sku-sheet">
        <view class="sku-sheet__head">
          <BaseImage
            class="sku-sheet__image"
            :src="currentDisplayImage"
            mode="aspectFill"
            radius-preset="thumb"
          />

          <view class="sku-sheet__summary">
            <text class="sku-sheet__price">￥{{ priceText }}</text>
            <text
              class="sku-sheet__origin"
              :class="{ 'sku-sheet__origin--placeholder': !originalPriceText }"
            >
              {{ originalPriceText ? `￥${originalPriceText}` : '￥0.00' }}
            </text>
            <text class="sku-sheet__selected">已选：{{ selectedSummaryText }}</text>
            <text v-if="stockText" class="sku-sheet__stock">库存：{{ stockText }}</text>
          </view>

        </view>

        <view v-if="hasColorOptions" class="spec-group spec-group--sheet">
          <view class="spec-head">
            <text class="spec-label">颜色</text>
          </view>
          <view class="color-options">
            <BaseChip
              v-for="(spec, idx) in product.specs"
              :key="`${spec.name}-${idx}`"
              class="sku-option-chip"
              size="sm"
              variant="outline"
              :selected="selectedSpec === idx"
              @click="selectedSpec = idx"
            >
              {{ spec.name }}
            </BaseChip>
          </view>
        </view>

        <view v-if="hasSizeOptions" class="spec-group spec-group--sheet">
          <view class="spec-head">
            <text class="spec-label">尺码</text>
          </view>
          <view class="size-options">
            <BaseChip
              v-for="(size, idx) in product.sizes"
              :key="`${size}-${idx}`"
              class="sku-option-chip"
              size="sm"
              variant="outline"
              :selected="selectedSize === idx"
              @click="selectedSize = idx"
            >
              {{ size }}
            </BaseChip>
          </view>
        </view>

        <view class="spec-group spec-group--sheet">
          <view class="spec-head">
            <text class="spec-label">数量</text>
          </view>
          <view class="qty-stepper">
            <BaseIconButton
              class="qty-btn"
              size="64rpx"
              radius="var(--app-radius-sm)"
              bg-color="var(--app-field-bg)"
              active-bg-color="var(--app-press-bg-soft)"
              :disabled="purchaseQty <= 1"
              @click="decreaseQty"
            >
              <AppIcon name="minus" :size="16" color="#4b5563" />
            </BaseIconButton>
            <text class="qty-value">{{ purchaseQty }}</text>
            <BaseIconButton
              class="qty-btn"
              size="64rpx"
              radius="var(--app-radius-sm)"
              bg-color="var(--app-field-bg)"
              active-bg-color="var(--app-press-bg-soft)"
              :disabled="purchaseQty >= maxPurchaseQty"
              @click="increaseQty"
            >
              <AppIcon name="plus" :size="16" color="#4b5563" />
            </BaseIconButton>
          </view>
        </view>
      </view>

      <template #footer>
        <view class="sku-sheet__footer">
          <BaseButton
            variant="primary"
            :custom-style="{ width: '100%', height: '88rpx', borderRadius: '44rpx' }"
            :label-style="{ fontSize: '26rpx', fontWeight: '700' }"
            @click="confirmAddToCart"
          >
            加入购物车
          </BaseButton>
        </view>
      </template>
    </BaseSheet>

    <view
      v-if="isEdgeTracking"
      class="swipe-mask"
      @touchstart.stop.prevent
      @touchmove.stop.prevent
      @touchend.stop.prevent
      @touchcancel.stop.prevent
    />
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import BaseSheet from '@/components/base/BaseSheet.vue'
import BaseTextButton from '@/components/base/BaseTextButton.vue'
import type { ProductDetail, RecommendProduct } from '@/api/product.types'
import { findSkuBySelection, getSkuDisplayPrice, getSkuOptionGroups, getSkuOriginalPrice, getSkuStock } from '@/api/product.api'
import { toast } from '@/utils/feedback'
import { createEdgeSwipeClose } from '@/utils/edgeSwipeClose'
import { checkLogin } from '@/utils/auth'
import { useCartStore } from '@/stores/cart'

const props = defineProps<{
  visible: boolean
  product: ProductDetail
  recommendProducts?: RecommendProduct[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'addToCart', payload: { product: ProductDetail; spec: string; size: string; qty: number }): void
}>()

const cart = useCartStore()
const isFavorite = ref(false)
const dragOffsetX = ref(0)
const isEdgeTracking = ref(false)
const isEdgeSwiping = ref(false)
const isAnimating = ref(false)
const scrollTop = ref(0)
const currentSlide = ref(0)
const selectedSpec = ref(0)
const selectedSize = ref(0)
const purchaseQty = ref(1)
const skuSheetOpen = ref(false)
const activeAccordion = ref<string>('')

const normalizedImages = computed(() => {
  const images = Array.isArray(props.product.images) ? props.product.images.filter(Boolean) : []
  return images.length ? images : ['']
})
const skuList = computed(() => props.product.skuList ?? [])
const skuOptionGroups = computed(() => getSkuOptionGroups(skuList.value))
const hasColorOptions = computed(() => !!skuOptionGroups.value.colorGroup && props.product.specs.length > 0)
const hasSizeOptions = computed(() => !!skuOptionGroups.value.sizeGroup && props.product.sizes.length > 0)
const selectedSpecName = computed(() => props.product.specs[selectedSpec.value]?.name || '默认')
const selectedSizeName = computed(() => props.product.sizes[selectedSize.value] || '均码')
const recommendProducts = computed(() => props.recommendProducts || [])
const showSkuEntry = computed(() => hasColorOptions.value || hasSizeOptions.value || skuList.value.length > 0)
const paramsEntries = computed(() =>
  Object.entries(props.product.params || {}).filter(([key, value]) => String(key || '').trim() && String(value || '').trim())
)
const currentSku = computed(() => {
  if (!skuList.value.length) return undefined

  return findSkuBySelection(skuList.value, {
    spec: skuOptionGroups.value.colorGroup ? selectedSpecName.value : undefined,
    size: skuOptionGroups.value.sizeGroup ? selectedSizeName.value : undefined
  })
})
const currentPrice = computed(() => getSkuDisplayPrice(currentSku.value))
const currentDisplayImage = computed(() => currentSku.value?.basic?.pic || normalizedImages.value[0] || '')
const currentStockCount = computed(() => {
  const skuStock = getSkuStock(currentSku.value)
  if (typeof skuStock === 'number') return skuStock

  const totalStock = Number(props.product.totalStock)
  if (Number.isFinite(totalStock) && totalStock >= 0) return Math.floor(totalStock)

  return undefined
})
const isOutOfStock = computed(() => typeof currentStockCount.value === 'number' && currentStockCount.value <= 0)
const maxPurchaseQty = computed(() => {
  if (typeof currentStockCount.value === 'number') {
    if (currentStockCount.value <= 0) return 1
    return currentStockCount.value
  }
  return 99
})
const stockText = computed(() => {
  if (typeof currentStockCount.value !== 'number') return ''
  return String(currentStockCount.value)
})
const selectedSummaryText = computed(() => {
  const parts: string[] = []
  if (hasColorOptions.value) parts.push(selectedSpecName.value)
  if (hasSizeOptions.value) parts.push(selectedSizeName.value)
  parts.push(`${purchaseQty.value}件`)
  return parts.join(' / ')
})
const priceText = computed(() => {
  if (typeof currentPrice.value === 'number') {
    return formatPrice(currentPrice.value)
  }

  const minPrice = Number(props.product.minPrice)
  const maxPrice = Number(props.product.maxPrice)
  if (skuList.value.length && Number.isFinite(minPrice) && Number.isFinite(maxPrice) && maxPrice > minPrice) {
    return `${formatPrice(minPrice)} ~ ${formatPrice(maxPrice)}`
  }

  return formatPrice(Number(props.product.price ?? 0))
})
const originalPriceText = computed(() => {
  if (currentSku.value) {
    const originalPrice = getSkuOriginalPrice(currentSku.value)
    if (typeof currentPrice.value !== 'number' || typeof originalPrice !== 'number' || originalPrice <= currentPrice.value) {
      return ''
    }
    return formatPrice(originalPrice)
  }

  if (skuList.value.length) return ''

  const value = Number(props.product.originalPrice)
  const current = Number(props.product.price || 0)
  if (!Number.isFinite(value) || value <= current) return ''
  return formatPrice(value)
})
const ratingText = computed(() => `${props.product.rating} 分 · ${props.product.reviewCount} 条评价`)
const detailText = computed(() => props.product.subTitle || props.product.description || '这是一件兼顾舒适和日常搭配的精选单品。')
const serviceText = computed(() => {
  const list = Array.isArray(props.product.serviceList) ? props.product.serviceList.filter(Boolean) : []
  if (list.length) return list.join('，')
  return '支持 7 天无理由退换，下单后 24 小时内发货。'
})

const formatPrice = (value: number) => {
  const n = Number(value || 0)
  if (!Number.isFinite(n)) return '0.00'
  return n.toFixed(2)
}

const getWindowWidthPx = () => {
  try {
    return Number(uni.getSystemInfoSync().windowWidth) || 375
  } catch {
    return 375
  }
}

const closeWithAnimation = (afterClose?: () => void) => {
  isEdgeTracking.value = false
  isEdgeSwiping.value = false
  dragOffsetX.value = 0
  isAnimating.value = false
  setTimeout(() => {
    emit('close')
    afterClose?.()
  }, 300)
}

const edgeSwipe = createEdgeSwipeClose({
  enabled: () => !!props.visible,
  getWidthPx: () => getWindowWidthPx(),
  onTrackingChange: (tracking) => {
    isEdgeTracking.value = tracking
    if (!tracking) dragOffsetX.value = 0
  },
  onDrag: (dx) => {
    isEdgeSwiping.value = dx > 0
    dragOffsetX.value = dx
  },
  onClose: () => closeWithAnimation()
})

const overlayStyle = computed(() => {
  if (!isEdgeSwiping.value) return {}
  return {
    transform: `translateX(${dragOffsetX.value}px)`,
    transition: 'none',
    touchAction: 'none'
  }
})

const onSwiperChange = (e: any) => {
  currentSlide.value = e.detail.current
}

const handleAccordionOpen = (activeNames: string | any[]) => {
  if (Array.isArray(activeNames)) {
    activeAccordion.value = activeNames.length ? String(activeNames[0]) : ''
    return
  }
  activeAccordion.value = String(activeNames ?? '')
}

const handleAccordionClose = (activeNames: string | any[]) => {
  if (Array.isArray(activeNames)) return
  if (String(activeAccordion.value) !== String(activeNames ?? '')) return
  activeAccordion.value = ''
}

const toggleFavorite = () => {
  if (!checkLogin()) return
  isFavorite.value = !isFavorite.value
}

const openSkuSheet = () => {
  if (!showSkuEntry.value) return
  skuSheetOpen.value = true
}

const closeSkuSheet = () => {
  skuSheetOpen.value = false
}

const decreaseQty = () => {
  purchaseQty.value = Math.max(1, purchaseQty.value - 1)
}

const increaseQty = () => {
  purchaseQty.value = Math.min(maxPurchaseQty.value, purchaseQty.value + 1)
}

const emitAddToCart = () => {
  emit('addToCart', {
    product: props.product,
    spec: selectedSpecName.value,
    size: selectedSizeName.value,
    qty: purchaseQty.value
  })
}

const confirmAddToCart = () => {
  if (isOutOfStock.value) {
    toast('当前规格已售罄')
    return
  }
  emitAddToCart()
  closeSkuSheet()
}

const handlePrimaryAction = () => {
  if (!showSkuEntry.value && isOutOfStock.value) {
    toast('当前商品已售罄')
    return
  }
  if (!skuList.value.length) {
    toast('规格加载中')
    return
  }
  if (showSkuEntry.value) {
    openSkuSheet()
    return
  }
  emitAddToCart()
}

const goToCart = () => {
  closeWithAnimation(() => {
    uni.$emit('mall-ease:switch-home-tab', 'Cart')
  })
}

watch(
  () => props.visible,
  async (val) => {
    if (!val) return
    scrollTop.value = 0
    currentSlide.value = 0
    selectedSpec.value = 0
    selectedSize.value = 0
    purchaseQty.value = 1
    skuSheetOpen.value = false
    activeAccordion.value = ''
    await nextTick()
    requestAnimationFrame(() => {
      isAnimating.value = true
    })
  }
)

watch(maxPurchaseQty, (nextQty) => {
  if (!Number.isFinite(nextQty) || nextQty < 1) return
  if (purchaseQty.value > nextQty) {
    purchaseQty.value = nextQty
  }
})
</script>

<style lang="scss" scoped>
.product-detail-view {
  @include app-overlay-right($z: $app-z-overlay + 10);

  &.is-gesture-tracking {
    @include app-swipe-scroll-lock;
  }
}

.swipe-mask {
  position: absolute;
  inset: 0;
  z-index: 9999;
  background: transparent;
}

.detail-content {
  flex: 1;
  min-height: 0;
  height: 0;
}

.gallery-section {
  position: relative;
  width: 100%;
  height: min(calc(var(--app-viewport-height) * 0.5), 88vw);
  background: var(--app-field-bg);
}

.product-swiper,
.product-image {
  width: 100%;
  height: 100%;
}

.swiper-dots {
  position: absolute;
  bottom: 28rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 14rpx;
}

.dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: rgba(17, 24, 39, 0.16);

  &.active {
    background: #111827;
  }
}

.info-section {
  padding: 40rpx 32rpx 24rpx;
}

.info-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
}

.info-left {
  flex: 1;
  min-width: 0;
}

.category-tag {
  display: inline-flex;
  font-size: 18rpx;
  line-height: 1;
  color: $theme-gray-500;
  margin-bottom: 12rpx;
}

.product-name {
  display: block;
  font-size: 30rpx;
  line-height: 1.4;
  font-weight: 700;
  color: $theme-gray-900;
}

.price-block {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8rpx;
  flex-shrink: 0;
}

.product-price {
  @include app-price-text;
  font-size: 38rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.product-price-origin {
  @include app-price-text;
  font-size: 20rpx;
  color: $theme-gray-400;
  text-decoration: line-through;
}

.product-price-origin--placeholder {
  visibility: hidden;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 14rpx;
  margin-top: 16rpx;
}

.stars {
  display: flex;
  gap: 4rpx;
}

.rating-text {
  font-size: 20rpx;
  color: $theme-gray-500;
}

.stock-row {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-top: 18rpx;
}

.stock-label,
.stock-value {
  font-size: 20rpx;
  color: $theme-gray-500;
}

.product-desc {
  display: block;
  margin-top: 20rpx;
  font-size: 22rpx;
  line-height: 1.8;
  color: $theme-gray-600;
}

.divider {
  height: 1rpx;
  background: $theme-gray-100;
  margin: 28rpx 0;
}

.sku-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  padding: 8rpx 0;
}

.sku-entry__meta {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.sku-entry__label {
  font-size: 22rpx;
  font-weight: 600;
  color: $theme-gray-900;
}

.sku-entry__value {
  flex: 1;
  min-width: 0;
  font-size: 20rpx;
  color: $theme-gray-500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.spec-group {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.spec-group--sheet + .spec-group--sheet {
  margin-top: 32rpx;
}

.spec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.spec-label {
  font-size: 22rpx;
  font-weight: 600;
  color: $theme-gray-900;
}

.color-options {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.size-options {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.sku-sheet {
  display: flex;
  flex-direction: column;
  padding: 0 12rpx;
}

.sku-sheet__head {
  display: flex;
  align-items: flex-start;
  gap: 24rpx;
  margin-bottom: 36rpx;
}

.sku-sheet__image {
  width: 160rpx;
  height: 160rpx;
  flex-shrink: 0;
  background: var(--app-field-bg);
}

.sku-sheet__summary {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10rpx;
  min-height: 160rpx;
  padding: 4rpx 0;
}

.sku-sheet__price {
  @include app-price-text;
  font-size: 40rpx;
  line-height: 1;
  font-weight: 700;
  color: $theme-gray-900;
}

.sku-sheet__origin {
  @include app-price-text;
  font-size: 20rpx;
  line-height: 1.1;
  color: $theme-gray-400;
  text-decoration: line-through;
}

.sku-sheet__origin--placeholder {
  visibility: hidden;
}

.sku-sheet__selected,
.sku-sheet__stock {
  font-size: 20rpx;
  line-height: 1.35;
  color: $theme-gray-500;
}

.sku-sheet__footer {
  padding: 0 12rpx;
}

.sku-option-chip {
  flex: 0 0 auto;
}

.sku-option-chip:deep(.u-tag) {
  min-width: 124rpx;
  justify-content: center;
  padding: 8rpx 22rpx !important;
  border-radius: var(--app-radius-sm) !important;
}

.sku-option-chip:deep(.base-chip__text) {
  font-size: 20rpx;
}

.qty-stepper {
  display: inline-flex;
  align-items: center;
  gap: 16rpx;
  padding: 0 6rpx;
}

.qty-btn {
  flex-shrink: 0;
}

.qty-value {
  min-width: 56rpx;
  padding: 0 8rpx;
  text-align: center;
  line-height: 1.2;
  font-size: 28rpx;
  font-weight: 600;
  color: $theme-gray-900;
}

.accordion-section :deep(.u-cell__body) {
  padding: 0 !important;
}

.accordion-section :deep(.u-collapse-item__content__text) {
  padding: 0 !important;
}

.accordion-section :deep(.u-collapse-item) {
  border-top: 1rpx solid $theme-gray-100;
}

.accordion-section :deep(.u-collapse-item:first-child) {
  border-top: none;
}

.accordion-header {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12rpx;
  padding: 24rpx 0;
}

.accordion-title {
  flex: 1;
  font-size: 22rpx;
  font-weight: 600;
  color: $theme-gray-900;
}

.accordion-content {
  padding-bottom: 24rpx;
  font-size: 20rpx;
  line-height: 1.8;
  color: $theme-gray-600;
}

.graphic-section {
  margin-top: 24rpx;
  background: $app-surface;
  border-top: 1rpx solid $theme-gray-100;
}

.section-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18rpx;
  padding: 52rpx 0;
}

.divider-line {
  width: 56rpx;
  height: 1rpx;
  background: $theme-gray-300;
}

.divider-text {
  font-size: 22rpx;
  color: $theme-gray-500;
}

.detail-block {
  width: 100%;
}

.detail-image-container {
  position: relative;
  width: 100%;
}

.detail-image {
  width: 100%;
  height: 560rpx;
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(17, 24, 39, 0.62), rgba(17, 24, 39, 0.18), transparent);
}

.image-text {
  position: absolute;
  left: 40rpx;
  right: 40rpx;
  bottom: 48rpx;
}

.image-title {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  color: #fff;
  margin-bottom: 10rpx;
}

.image-desc {
  display: block;
  font-size: 20rpx;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.9);
}

.story-block {
  padding: 56rpx 40rpx;
  text-align: center;
  background: $app-surface;
}

.story-title {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-900;
  margin-bottom: 16rpx;
}

.story-text {
  display: block;
  max-width: 560rpx;
  margin: 0 auto;
  font-size: 20rpx;
  line-height: 1.8;
  color: $theme-gray-500;
}

.specs-table {
  padding: 52rpx 32rpx;
  background: var(--app-field-bg);
}

.specs-table-inner {
  background: $app-surface;
  border: 1rpx solid $theme-gray-100;
  border-radius: var(--app-radius-lg);
  padding: 32rpx 28rpx;
}

.specs-table-title {
  display: block;
  text-align: center;
  font-size: 22rpx;
  font-weight: 700;
  color: $theme-gray-900;
  margin-bottom: 24rpx;
}

.specs-rows {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.specs-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid $theme-gray-100;
}

.specs-row:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.specs-key,
.specs-value {
  font-size: 20rpx;
}

.specs-key {
  color: $theme-gray-500;
}

.specs-value {
  color: $theme-gray-900;
}

.recommend-section {
  padding: 52rpx 0 40rpx;
  background: var(--app-field-bg);
}

.recommend-title {
  display: block;
  padding: 0 32rpx;
  margin-bottom: 28rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.recommend-list {
  display: flex;
  gap: 24rpx;
  padding: 0 32rpx 12rpx;
}

.recommend-item {
  width: 220rpx;
  flex-shrink: 0;
}

.recommend-image-wrap {
  width: 220rpx;
  height: 300rpx;
  margin-bottom: 14rpx;
  background: $theme-gray-100;
}

.recommend-name {
  display: block;
  font-size: 20rpx;
  font-weight: 600;
  color: $theme-gray-900;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recommend-price {
  display: block;
  margin-top: 8rpx;
  font-size: 20rpx;
  color: $theme-gray-700;
  @include app-price-text;
}

.bottom-bar {
  flex-shrink: 0;
  box-shadow: var(--app-shadow-bottom-bar);
}

.quick-actions {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.quick-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 72rpx;
}

.cart-icon-wrap {
  position: relative;
  width: 48rpx;
  height: 48rpx;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.cart-badge {
  position: absolute;
  top: -10rpx;
  right: -18rpx;
  min-width: 30rpx;
  height: 30rpx;
  padding: 0 8rpx;
  border-radius: 999rpx;
  background: #111827;
  border: 2rpx solid #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.cart-badge-text {
  font-size: 18rpx;
  line-height: 1;
  font-weight: 700;
  color: #fff;
}

.bar-divider {
  width: 1rpx;
  height: 60rpx;
  background: $theme-gray-200;
  margin: 0 20rpx 0 12rpx;
}
</style>
