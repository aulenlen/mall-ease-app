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
            <text v-if="originalPriceText" class="product-price-origin">￥{{ originalPriceText }}</text>
          </view>
        </view>

        <view class="meta-row">
          <view class="stars">
            <AppIcon v-for="i in 5" :key="i" name="star" :size="12" color="#facc15" />
          </view>
          <text class="rating-text">{{ ratingText }}</text>
        </view>

        <view v-if="typeof product.totalStock === 'number'" class="stock-row">
          <text class="stock-label">库存</text>
          <text class="stock-value">{{ product.totalStock }}</text>
        </view>

        <text class="product-desc">{{ product.description }}</text>

        <view v-if="hasSpecs" class="divider" />

        <view v-if="hasSpecs" class="spec-section">
          <view v-if="product.specs.length" class="spec-group">
            <view class="spec-head">
              <text class="spec-label">颜色</text>
              <text class="spec-value">{{ selectedSpecName }}</text>
            </view>
            <view class="color-options">
              <BaseIconButton
                v-for="(spec, idx) in product.specs"
                :key="`${spec.name}-${idx}`"
                class="color-btn"
                :class="{ active: selectedSpec === idx }"
                size="64rpx"
                radius="var(--app-radius-pill)"
                bg-color="transparent"
                active-bg-color="transparent"
                :pressed-scale="0.95"
                @click="selectedSpec = idx"
              >
                <view class="color-inner" :style="getColorStyle(spec.colorHex)" />
              </BaseIconButton>
            </view>
          </view>

          <view v-if="product.sizes.length" class="spec-group">
            <view class="spec-head">
              <text class="spec-label">尺码</text>
              <text class="spec-value">{{ selectedSizeName }}</text>
            </view>
            <view class="size-options">
              <BaseChip
                v-for="(size, idx) in product.sizes"
                :key="`${size}-${idx}`"
                variant="outline"
                :selected="selectedSize === idx"
                @click="selectedSize = idx"
              >
                {{ size }}
              </BaseChip>
            </view>
          </view>
        </view>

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
        @click="handleAddToCart"
      >
        加入购物车
      </BaseButton>
    </BaseActionBar>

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
import BaseTextButton from '@/components/base/BaseTextButton.vue'
import type { ProductDetail, RecommendProduct } from '@/api/product.types'
import { isGradient } from '@/utils/color'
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
const activeAccordion = ref<string>('')

const normalizedImages = computed(() => {
  const images = Array.isArray(props.product.images) ? props.product.images.filter(Boolean) : []
  return images.length ? images : ['']
})
const selectedSpecName = computed(() => props.product.specs[selectedSpec.value]?.name || '默认')
const selectedSizeName = computed(() => props.product.sizes[selectedSize.value] || '均码')
const recommendProducts = computed(() => props.recommendProducts || [])
const hasSpecs = computed(() => props.product.specs.length > 0 || props.product.sizes.length > 0)
const paramsEntries = computed(() =>
  Object.entries(props.product.params || {}).filter(([key, value]) => String(key || '').trim() && String(value || '').trim())
)
const priceText = computed(() => formatPrice(props.product.price))
const originalPriceText = computed(() => {
  const value = Number(props.product.originalPrice)
  if (!Number.isFinite(value) || value <= Number(props.product.price || 0)) return ''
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

const getColorStyle = (colorHex: string) => {
  if (isGradient(colorHex)) return { background: colorHex }
  return { backgroundColor: colorHex }
}

const toggleFavorite = () => {
  if (!checkLogin()) return
  isFavorite.value = !isFavorite.value
}

const handleAddToCart = () => {
  emit('addToCart', {
    product: props.product,
    spec: selectedSpecName.value,
    size: selectedSizeName.value,
    qty: 1
  })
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
    activeAccordion.value = ''
    await nextTick()
    requestAnimationFrame(() => {
      isAnimating.value = true
    })
  }
)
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

.spec-section {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
}

.spec-group {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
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

.spec-value {
  font-size: 20rpx;
  color: $theme-gray-500;
}

.color-options {
  display: flex;
  gap: 24rpx;
}

.color-btn {
  transition: box-shadow 0.16s ease;

  &.active {
    box-shadow: 0 0 0 4rpx #fff, 0 0 0 6rpx #111827;
  }
}

.color-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 1rpx solid $theme-gray-200;
}

.size-options {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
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
