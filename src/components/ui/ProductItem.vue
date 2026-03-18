<template>
  <BasePressable
    class="product-item"
    :class="[
      `product-item--${layout}`,
      { 'product-item--with-divider': layout === 'list' && showDivider }
    ]"
    :pressed-scale="layout === 'list' ? 1 : 0.98"
    @click="$emit('click', product)"
  >
    <BaseImage
      :src="product.pic"
      mode="aspectFill"
      :radius-preset="layout === 'grid' ? 'none' : 'thumb'"
      class="product-item__image"
    >
      <view v-if="$slots['image-badges']" class="product-item__image-badges">
        <slot name="image-badges" />
      </view>
      <view v-if="$slots['image-action']" class="product-item__image-action">
        <slot name="image-action" />
      </view>
    </BaseImage>

    <view class="product-item__content">
      <view v-if="layout === 'list'" class="product-item__meta">
        <text class="product-item__label">{{ listLabel }}</text>
        <view v-if="$slots['meta-action']" class="product-item__meta-action">
          <slot name="meta-action" />
        </view>
      </view>
      <view v-else class="product-item__brand-row">
        <text class="product-item__brand">{{ brandLabel }}</text>
        <text v-if="categoryLabel" class="product-item__category">{{ categoryLabel }}</text>
      </view>

      <text class="product-item__name" :class="{ 'product-item__name--grid': layout === 'grid' }">
        <template v-if="highlightParts.length">
          <template v-for="(part, idx) in highlightParts" :key="`${product.spuId}-${idx}`">
            <text :class="{ 'product-item__highlight': part.isMatch }">{{ part.text }}</text>
          </template>
        </template>
        <template v-else>
          {{ product.name }}
        </template>
      </text>

      <view v-if="layout === 'list'" class="product-item__footer">
        <view class="product-item__price-row">
          <text class="product-item__currency">￥</text>
          <text class="product-item__price product-item__price--list">{{ product.minPrice }}</text>
          <text v-if="hasOriginalPrice" class="product-item__original-price">￥{{ originalPrice }}</text>
        </view>
        <view v-if="$slots['footer-action']" class="product-item__footer-action">
          <slot name="footer-action" />
        </view>
      </view>
      <view v-else class="product-item__grid-footer">
        <text class="product-item__price product-item__price--grid">￥{{ product.minPrice }}</text>
        <view v-if="$slots['footer-action']" class="product-item__footer-action">
          <slot name="footer-action" />
        </view>
      </view>
    </view>
  </BasePressable>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { HomeRecommendVO } from '@/api/home.types'
import type { SearchProductVO } from '@/api/search.types'
import BaseImage from '@/components/base/BaseImage.vue'
import BasePressable from '@/components/base/BasePressable.vue'

interface HighlightPart {
  text: string
  isMatch: boolean
}

type ProductCardItem = Pick<HomeRecommendVO, 'spuId' | 'name' | 'pic' | 'brandName' | 'minPrice'> &
  Partial<Pick<SearchProductVO, 'categoryName'>>

const props = withDefaults(defineProps<{
  product: ProductCardItem
  layout?: 'grid' | 'list'
  highlightParts?: HighlightPart[]
  originalPrice?: string | number | null
  showDivider?: boolean
}>(), {
  layout: 'grid',
  highlightParts: () => [],
  originalPrice: '',
  showDivider: true
})

defineEmits<{
  (e: 'click', product: ProductCardItem): void
}>()

const listLabel = computed(() => props.product.categoryName || props.product.brandName || '精选')
const brandLabel = computed(() => props.product.brandName || '精选')
const categoryLabel = computed(() => props.product.categoryName || '')
const hasOriginalPrice = computed(() => props.originalPrice !== '' && props.originalPrice !== null && props.originalPrice !== undefined)
</script>

<style lang="scss" scoped>
.product-item {
  width: 100%;
  box-sizing: border-box;
}

.product-item--list {
  --product-item-list-image-size: 200rpx;
  --product-item-list-gap: 24rpx;
  position: relative;
  display: flex;
  gap: var(--product-item-list-gap);
  margin-bottom: 56rpx;
  background: transparent;
}

.product-item--with-divider::after {
  content: '';
  position: absolute;
  left: calc(var(--product-item-list-image-size) + var(--product-item-list-gap));
  right: 0;
  bottom: -28rpx;
  height: 1rpx;
  background: rgba(17, 24, 39, 0.14);
}

.product-item--grid {
  background: $app-surface;
  border-radius: var(--app-radius-md);
  border: var(--app-border-card);
  overflow: hidden;
}

.product-item__image {
  position: relative;
  overflow: hidden;
  background: var(--app-field-bg);
  flex-shrink: 0;
}

.product-item--list .product-item__image {
  width: var(--product-item-list-image-size);
  height: var(--product-item-list-image-size);
}

.product-item--grid .product-item__image {
  width: 100%;
  padding-bottom: 100%;
}

.product-item__image-badges {
  position: absolute;
  top: 12rpx;
  left: 12rpx;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.product-item__image-action {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
  z-index: 1;
}

.product-item__content {
  min-width: 0;
}

.product-item--list .product-item__content {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8rpx 0;
}

.product-item--grid .product-item__content {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 18rpx 14rpx 24rpx;
  background: $app-surface;
}

.product-item__meta {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16rpx;
}

.product-item__meta-action,
.product-item__footer-action {
  flex-shrink: 0;
}

.product-item__label,
.product-item__brand,
.product-item__category {
  font-size: 20rpx;
  color: $app-text-muted;
}

.product-item__label {
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.product-item__brand-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
}

.product-item__name {
  font-size: 28rpx;
  font-weight: 700;
  color: #1a1a1a;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-item__name--grid {
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.3;
}

.product-item__highlight {
  color: #000;
  text-decoration: underline;
  text-decoration-thickness: 4rpx;
  text-underline-offset: 4rpx;
}

.product-item__footer,
.product-item__grid-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.product-item__footer {
  margin-top: 16rpx;
}

.product-item__grid-footer {
  margin-top: 4rpx;
}

.product-item__price-row {
  display: flex;
  align-items: baseline;
  gap: 4rpx;
  min-width: 0;
}

.product-item__currency {
  font-size: 24rpx;
  font-weight: 700;
  color: #1a1a1a;
}

.product-item__price {
  color: #1a1a1a;
  @include app-price-text;
}

.product-item__price--list {
  font-size: 32rpx;
  font-weight: 700;
}

.product-item__price--grid {
  font-size: 28rpx;
  font-weight: 700;
}

.product-item__original-price {
  margin-left: 8rpx;
  font-size: 22rpx;
  color: #ccc;
  text-decoration: line-through;
}
</style>
