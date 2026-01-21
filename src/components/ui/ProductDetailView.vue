<template>
  <view
    v-if="visible"
    class="product-detail-view"
    :class="{ 'is-visible': isAnimating }"
    :style="overlayStyle"
    @touchstart="edgeSwipe.onTouchStart"
    @touchmove="edgeSwipe.onTouchMove"
    @touchend="edgeSwipe.onTouchEnd"
  >
    <!-- 顶部悬浮 Header -->
    <view class="detail-header">
      <view class="header-btn" @click="handleClose">
        <AppIcon name="arrow-left" :size="20" color="#000" />
      </view>
      <view class="header-actions">
        <view class="header-btn">
          <AppIcon name="share" :size="18" color="#000" />
        </view>
        <view class="header-btn" @click="toggleFavorite">
          <AppIcon
            name="heart"
            :size="18"
            color="#000"
          />
        </view>
      </view>
    </view>

    <!-- 主内容滚动区 -->
    <scroll-view class="detail-content" scroll-y :scroll-top="scrollTop">
      <!-- 商品主图轮播 -->
      <view class="gallery-section">
        <swiper
          class="product-swiper"
          :current="currentSlide"
          @change="onSwiperChange"
          circular
          :autoplay="false"
        >
          <swiper-item v-for="(img, idx) in product.images" :key="idx">
            <image class="product-image" :src="img" mode="aspectFill" />
          </swiper-item>
        </swiper>
        <!-- 轮播指示器 -->
        <view class="swiper-dots">
          <view
            v-for="(_, idx) in product.images"
            :key="idx"
            class="dot"
            :class="{ active: idx === currentSlide }"
          />
        </view>
      </view>

      <!-- 商品基础信息 -->
      <view class="info-section">
        <view class="info-header">
          <view class="info-left">
            <text class="category-tag">{{ product.categoryName }}</text>
            <text class="product-name">{{ product.name }}</text>
          </view>
          <text class="product-price">¥{{ product.price }}</text>
        </view>

        <!-- 评分 -->
        <view class="rating-row">
          <view class="stars">
            <AppIcon
              v-for="i in 5"
              :key="i"
              name="star"
              :size="12"
              color="#facc15"
            />
          </view>
          <text class="rating-text">{{ product.rating }} ({{ product.reviewCount }} Reviews)</text>
        </view>

        <text class="product-desc">{{ product.description }}</text>

        <view class="divider" />

        <!-- 规格选择器 -->
        <view class="spec-section">
          <!-- 颜色选择 -->
          <view class="spec-group">
            <text class="spec-label">
              Color: <text class="spec-value">{{ selectedSpecName }}</text>
            </text>
            <view class="color-options">
              <view
                v-for="(spec, idx) in product.specs"
                :key="idx"
                class="color-btn"
                :class="{ active: selectedSpec === idx }"
                @click="selectedSpec = idx"
              >
                <view
                  class="color-inner"
                  :style="getColorStyle(spec.colorHex)"
                />
              </view>
            </view>
          </view>

          <!-- 尺码选择 -->
          <view class="spec-group">
            <text class="spec-label">
              Size: <text class="spec-value">{{ product.sizes[selectedSize] }}</text>
            </text>
            <view class="size-options">
              <view
                v-for="(size, idx) in product.sizes"
                :key="idx"
                class="size-btn"
                :class="{ active: selectedSize === idx }"
                @click="selectedSize = idx"
              >
                {{ size }}
              </view>
            </view>
          </view>
        </view>

        <view class="divider" />

        <!-- 折叠信息面板 -->
        <view class="accordion-section">
          <view class="accordion-item" @click="toggleAccordion('details')">
            <view class="accordion-header">
              <text class="accordion-title">Product Details</text>
              <AppIcon
                name="chevron-right"
                :size="14"
                :style="{ transform: activeAccordion === 'details' ? 'rotate(90deg)' : 'rotate(0)' }"
              />
            </view>
            <view v-if="activeAccordion === 'details'" class="accordion-content">
              <text>这里是更详细的产品参数描述。材质来源、工艺细节、保养建议等。精选全球好物，致力于提升您的生活品质。</text>
            </view>
          </view>

          <view class="accordion-item" @click="toggleAccordion('shipping')">
            <view class="accordion-header">
              <AppIcon name="briefcase" :size="14" />
              <text class="accordion-title">Shipping & Returns</text>
              <AppIcon
                name="chevron-right"
                :size="14"
                :style="{ transform: activeAccordion === 'shipping' ? 'rotate(90deg)' : 'rotate(0)' }"
              />
            </view>
            <view v-if="activeAccordion === 'shipping'" class="accordion-content">
              <text>免费配送。支持 7 天无理由退换货。下单后 24 小时内发货，预计 2-3 天送达。</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 图文详情区 -->
      <view class="graphic-section">
        <view class="section-divider">
          <view class="divider-line" />
          <text class="divider-text">GRAPHIC DETAILS</text>
          <view class="divider-line" />
        </view>

        <view
          v-for="(section, idx) in product.detailSections"
          :key="idx"
          class="detail-block"
        >
          <view class="detail-image-container">
            <image class="detail-image" :src="section.img" mode="aspectFill" />
            <view class="image-overlay" />
            <view class="image-text">
              <text class="image-title">{{ section.title }}</text>
              <text class="image-desc">{{ section.text }}</text>
            </view>
          </view>

          <!-- 间隔故事文字 -->
          <view v-if="idx % 2 === 0" class="story-block">
            <text class="story-title">The Art of Living</text>
            <text class="story-text">
              Embrace the essence of minimalism. Designed for those who appreciate the subtle beauty in everyday objects.
            </text>
          </view>
        </view>

        <!-- 规格参数表格 -->
        <view class="specs-table">
          <view class="specs-table-inner">
            <text class="specs-table-title">Specifications</text>
            <view class="specs-rows">
              <view
                v-for="(value, key) in product.params"
                :key="key"
                class="specs-row"
              >
                <text class="specs-key">{{ key }}</text>
                <text class="specs-value">{{ value }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 猜你喜欢 -->
      <view class="recommend-section">
        <text class="recommend-title">You May Also Like</text>
        <scroll-view class="recommend-scroll" scroll-x>
          <view class="recommend-list">
            <view
              v-for="item in recommendProducts"
              :key="item.id"
              class="recommend-item"
            >
              <view class="recommend-image-wrap">
                <image class="recommend-image" :src="item.image" mode="aspectFill" />
              </view>
              <text class="recommend-name">{{ item.name }}</text>
              <text class="recommend-price">¥{{ item.price }}</text>
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- 底部占位，防止被 BottomBar 遮挡 -->
      <view class="bottom-placeholder" />
    </scroll-view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="favorite-action" @click="toggleFavorite">
        <AppIcon
          name="heart"
          :size="20"
          color="#000"
        />
        <text class="action-label">Save</text>
      </view>
      <view class="bar-divider" />
      <view class="add-cart-btn" @click="handleAddToCart">
        Add to Cart - ¥{{ product.price }}
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import AppIcon from './AppIcon.vue'
import type { ProductDetail, RecommendProduct } from '@/api/product.types'
import { getColorHex, isGradient } from '@/utils/color'
import { createEdgeSwipeClose } from '@/utils/edgeSwipeClose'

const props = defineProps<{
  visible: boolean
  product: ProductDetail
  recommendProducts?: RecommendProduct[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'addToCart', payload: { product: ProductDetail; spec: string; size: string; qty: number }): void
}>()

// Edge-swipe back：从左侧边缘右滑关闭（更贴近原生手势后退）
const dragOffsetX = ref(0)
const isEdgeSwiping = ref(false)
const getWindowWidthPx = () => {
  try {
    return Number(uni.getSystemInfoSync().windowWidth) || 375
  } catch {
    return 375
  }
}
const edgeSwipe = createEdgeSwipeClose({
  enabled: () => !!props.visible,
  getWidthPx: () => getWindowWidthPx(),
  onDrag: (dx) => {
    isEdgeSwiping.value = dx > 0
    dragOffsetX.value = dx
  },
  onClose: () => handleClose()
})
const overlayStyle = computed(() => {
  if (!isEdgeSwiping.value) return {}
  return {
    transform: `translateX(${dragOffsetX.value}px)`,
    transition: 'none'
  }
})

// 动画状态
const isAnimating = ref(false)
const scrollTop = ref(0)

// 轮播
const currentSlide = ref(0)
const onSwiperChange = (e: any) => {
  currentSlide.value = e.detail.current
}

// 规格选择
const selectedSpec = ref(0)
const selectedSize = ref(0)
const selectedSpecName = computed(() => props.product.specs[selectedSpec.value]?.name || '默认')

// 折叠面板
const activeAccordion = ref<string | null>(null)
const toggleAccordion = (key: string) => {
  activeAccordion.value = activeAccordion.value === key ? null : key
}

// 收藏
const isFavorite = ref(false)
const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value
}

// 颜色样式
const getColorStyle = (colorHex: string) => {
  if (isGradient(colorHex)) {
    return { background: colorHex }
  }
  return { backgroundColor: colorHex }
}

// 关闭
const handleClose = () => {
  // 关闭时重置手势状态，避免残留 transform
  isEdgeSwiping.value = false
  dragOffsetX.value = 0
  isAnimating.value = false
  setTimeout(() => {
    emit('close')
  }, 300)
}

// 加入购物车
const handleAddToCart = () => {
  emit('addToCart', {
    product: props.product,
    spec: selectedSpecName.value,
    size: props.product.sizes[selectedSize.value],
    qty: 1
  })
  handleClose()
}

// 监听 visible 变化触发动画
watch(() => props.visible, (val) => {
  if (val) {
    scrollTop.value = 0
    currentSlide.value = 0
    selectedSpec.value = 0
    selectedSize.value = 0
    activeAccordion.value = null
    nextTick(() => {
      isAnimating.value = true
    })
  }
})
</script>

<style lang="scss" scoped>
.product-detail-view {
  @include app-overlay-right();
}

// 顶部 Header
.detail-header {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  /* 同 SearchView：拆分写法，避免 calc(env + rpx) 在部分端上失效 */
  padding-left: 32rpx;
  padding-right: 32rpx;
  padding-bottom: 16rpx;
  padding-top: calc(var(--app-safe-top) + var(--app-top-gap));
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 20;
  pointer-events: none;
}

.header-btn {
  width: 80rpx;
  height: 80rpx;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  pointer-events: auto;
}

.header-actions {
  display: flex;
  gap: 24rpx;
}

// 内容滚动区
.detail-content {
  flex: 1;
  height: 100%;
}

// 商品主图轮播
.gallery-section {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  background: #f5f5f5;
}

.product-swiper {
  width: 100%;
  height: 100%;
}

.product-image {
  width: 100%;
  height: 100%;
}

.swiper-dots {
  position: absolute;
  bottom: 32rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 16rpx;
}

.dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.2);
  transition: background 0.3s;

  &.active {
    background: #000;
  }
}

// 商品信息区
.info-section {
  padding: 48rpx;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16rpx;
}

.info-left {
  flex: 1;
}

.category-tag {
  font-size: 20rpx;
  color: $app-text-muted;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  font-weight: 700;
  display: block;
  margin-bottom: 8rpx;
}

.product-name {
  font-size: 40rpx;
  font-weight: 700;
  color: #1a1a1a;
  font-family: Georgia, serif;
  line-height: 1.3;
}

.product-price {
  font-size: 36rpx;
  font-weight: 700;
  font-style: italic;
  font-family: Georgia, serif;
  color: #000;
}

.rating-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 32rpx;
}

.stars {
  display: flex;
  gap: 4rpx;
}

.rating-text {
  font-size: 22rpx;
  color: $app-text-muted;
  text-decoration: underline;
}

.product-desc {
  font-size: 26rpx;
  color: #666;
  line-height: 1.8;
  margin-bottom: 48rpx;
}

.divider {
  height: 1rpx;
  background: #f0f0f0;
  margin: 32rpx 0;
}

// 规格选择器
.spec-section {
  display: flex;
  flex-direction: column;
  gap: 40rpx;
}

.spec-group {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.spec-label {
  font-size: 22rpx;
  font-weight: 700;
  color: #1a1a1a;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.spec-value {
  color: $app-text-muted;
  font-weight: 400;
}

.color-options {
  display: flex;
  gap: 32rpx;
}

.color-btn {
  width: 64rpx;
  height: 64rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;

  &.active {
    box-shadow: 0 0 0 4rpx #fff, 0 0 0 6rpx #000;
  }
}

.color-inner {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 1rpx solid #e0e0e0;
}

.size-options {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.size-btn {
  padding: 16rpx 32rpx;
  font-size: 22rpx;
  border: 1rpx solid #e0e0e0;
  color: #666;
  transition: all 0.3s;

  &.active {
    background: #000;
    color: #fff;
    border-color: #000;
  }
}

// 折叠面板
.accordion-section {
  margin-top: 16rpx;
}

.accordion-item {
  border-top: 1rpx solid #f0f0f0;
  cursor: pointer;

  &:first-child {
    border-top: none;
  }
}

.accordion-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 0;
  gap: 16rpx;
}

.accordion-title {
  flex: 1;
  font-size: 22rpx;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.accordion-content {
  padding-bottom: 28rpx;
  font-size: 24rpx;
  color: #666;
  line-height: 1.8;
  animation: slideDown 0.2s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// 图文详情区
.graphic-section {
  margin-top: 32rpx;
  background: $app-surface;
  border-top: 1rpx solid #f0f0f0;
}

.section-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 64rpx 0;
  gap: 24rpx;
}

.divider-line {
  width: 64rpx;
  height: 1rpx;
  background: #ccc;
}

.divider-text {
  font-size: 22rpx;
  font-weight: 700;
  color: $app-text-muted;
  letter-spacing: 0.2em;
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
  height: 600rpx;
}

.image-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent, transparent);
  opacity: 0.6;
}

.image-text {
  position: absolute;
  bottom: 64rpx;
  left: 48rpx;
  right: 48rpx;
  color: #fff;
}

.image-title {
  font-size: 28rpx;
  font-weight: 700;
  letter-spacing: 0.1em;
  margin-bottom: 12rpx;
  display: block;
}

.image-desc {
  font-size: 24rpx;
  line-height: 1.6;
  opacity: 0.9;
}

.story-block {
  padding: 80rpx 64rpx;
  background: $app-surface;
  text-align: center;
}

.story-title {
  font-size: 36rpx;
  font-family: Georgia, serif;
  font-style: italic;
  color: #1a1a1a;
  margin-bottom: 24rpx;
  display: block;
}

.story-text {
  font-size: 22rpx;
  color: $app-text-muted;
  line-height: 2;
  max-width: 560rpx;
  margin: 0 auto;
}

// 规格表格
.specs-table {
  background: #f5f5f5;
  padding: 64rpx;
}

.specs-table-inner {
  background: $app-surface;
  border: 1rpx solid #e0e0e0;
  padding: 48rpx;
}

.specs-table-title {
  font-size: 22rpx;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  text-align: center;
  margin-bottom: 32rpx;
  display: block;
}

.specs-rows {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.specs-row {
  display: flex;
  justify-content: space-between;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
  font-size: 22rpx;
  color: #666;
}

.specs-key {
  color: $app-text-muted;
}

.specs-value {
  color: #1a1a1a;
}

// 猜你喜欢
.recommend-section {
  background: #f5f5f5;
  padding: 64rpx 0;
}

.recommend-title {
  font-size: 26rpx;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: #000;
  padding: 0 48rpx;
  margin-bottom: 40rpx;
  display: block;
}

.recommend-scroll {
  width: 100%;
}

.recommend-list {
  display: flex;
  gap: 32rpx;
  padding: 0 48rpx 32rpx;
}

.recommend-item {
  width: 240rpx;
  flex-shrink: 0;
}

.recommend-image-wrap {
  width: 240rpx;
  height: 320rpx;
  background: $app-surface;
  overflow: hidden;
  margin-bottom: 16rpx;
}

.recommend-image {
  width: 100%;
  height: 100%;
  mix-blend-mode: multiply;
  opacity: 0.9;
}

.recommend-name {
  font-size: 20rpx;
  font-weight: 700;
  color: #1a1a1a;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recommend-price {
  font-size: 20rpx;
  color: #666;
  font-family: Georgia, serif;
}

// 底部占位
.bottom-placeholder {
  height: 200rpx;
}

// 底部操作栏
.bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: $app-surface;
  border-top: 1rpx solid $theme-gray-100;
  padding: 24rpx 32rpx;
  padding-bottom: calc(var(--app-safe-bottom) + var(--app-bottom-gap));
  display: flex;
  align-items: center;
  gap: 24rpx;
  box-shadow: 0 -8rpx 32rpx rgba(0, 0, 0, 0.03);
  z-index: 30;
}

.favorite-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}

.action-label {
  font-size: 18rpx;
  color: #666;
}

.bar-divider {
  width: 1rpx;
  height: 64rpx;
  background: #e0e0e0;
  margin: 0 16rpx;
}

.add-cart-btn {
  flex: 1;
  height: 96rpx;
  background: #000;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.2em;
}
</style>
