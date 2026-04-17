<template>
  <view class="editorial-detail-view">
    <scroll-view :scroll-y="verticalScrollEnabled" class="content" :show-scrollbar="false">
      <view class="hero">
        <BaseImage class="hero-image" :src="detail.coverPic" mode="aspectFill" radius-preset="none" />
        <view class="hero-mask" />

        <view class="hero-content">
          <text class="hero-eyebrow">{{ heroEyebrow }}</text>
          <text class="hero-title">{{ headline }}</text>
          <text v-if="metaText" class="hero-meta">{{ metaText }}</text>
        </view>
      </view>

      <view class="article-body">
        <view v-if="loading && !hasDetail" class="state-card">
          <text class="state-title">正在加载文章</text>
          <text class="state-sub">请稍候片刻</text>
        </view>

        <view v-else-if="loadError && !hasDetail" class="state-card">
          <text class="state-title">文章加载失败</text>
          <text class="state-sub">{{ loadError }}</text>
          <BaseButton
            :custom-style="{ marginTop: '24rpx', minWidth: '220rpx', height: '76rpx', borderRadius: '38rpx' }"
            @click="loadDetail"
          >
            重新加载
          </BaseButton>
        </view>

        <template v-else>
          <view v-if="detail.subTitle" class="summary-card">
            <text class="summary-label">导读</text>
            <text class="summary-text">{{ detail.subTitle }}</text>
          </view>

          <view class="content-section">
            <view v-if="!detail.blocks.length" class="empty-content">
              <text class="empty-content__text">暂无正文内容</text>
            </view>

            <template v-else>
              <template v-for="block in detail.blocks" :key="block.id">
                <text
                  v-if="block.type === 'heading'"
                  class="text-block text-block--heading"
                >
                  {{ block.text }}
                </text>

                <text
                  v-else-if="block.type === 'paragraph'"
                  class="text-block"
                  :class="{ 'text-block--lead': block.lead }"
                >
                  {{ block.text }}
                </text>

                <view v-else class="image-block">
                  <BaseImage class="image-block__media" :src="block.url" mode="aspectFill" radius-preset="card" />
                  <text v-if="block.caption" class="image-block__caption">{{ block.caption }}</text>
                </view>
              </template>
            </template>
          </view>

          <view v-if="detail.products.length" class="related-section">
            <view class="section-head">
              <text class="section-title">文中商品</text>
              <text class="section-count">{{ detail.products.length }}件</text>
            </view>

            <view class="related-list">
              <BasePressable
                v-for="item in detail.products"
                :key="item.spuId"
                class="related-card"
                :pressed-scale="0.99"
                @click="openRelatedProduct(item)"
              >
                <view class="related-card__inner">
                  <BaseImage class="related-image" :src="item.pic" mode="aspectFill" radius-preset="card" />

                  <view class="related-main">
                    <text class="related-name">{{ item.name }}</text>
                    <text class="related-sub">{{ item.brandName || item.categoryPath || '精选商品' }}</text>
                    <text class="related-price">￥{{ formatPrice(item.minPrice) }}</text>
                  </view>

                  <BaseIconButton
                    size="56rpx"
                    radius="var(--app-radius-pill)"
                    bg-color="#111827"
                    active-bg-color="#000000"
                    :pressed-scale="0.95"
                    @click.stop="openRelatedProduct(item)"
                  >
                    <AppIcon name="chevron-right" :size="16" color="#ffffff" />
                  </BaseIconButton>
                </view>
              </BasePressable>
            </view>
          </view>
        </template>
      </view>
    </scroll-view>

    <ProductDetailView
      :visible="showProductDetail"
      :product="selectedProductDetail"
      :recommend-products="relatedRecommendProducts"
      @close="showProductDetail = false"
      @add-to-cart="handleAddToCart"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import { getEditorialDetail } from '@/api/editorial'
import { createEmptyEditorialDetail, type EditorialDetailModel } from '@/api/editorial.mapper'
import { getProductDetail } from '@/api/product.api'
import { convertToProductDetail, createProductDetailPreview, type ProductPreview } from '@/api/product.mapper'
import type { HomeRecommendModel } from '@/api/home.mapper'
import type { ProductDetail, ProductDetailCartSelection, RecommendProduct } from '@/api/product.types'
import { toast, toastSuccess } from '@/utils/feedback'
import { useSwipeVerticalScrollEnabled } from '@/utils/swipeGesture'
import { useCartStore } from '@/stores/cart'

const props = withDefaults(
  defineProps<{
    editorialId: string | number
    embed?: boolean
  }>(),
  {
    embed: false
  }
)

const emit = defineEmits<{
  (e: 'close'): void
}>()

const cart = useCartStore()
const verticalScrollEnabled = useSwipeVerticalScrollEnabled()
const loading = ref(false)
const loadError = ref('')
const detail = ref<EditorialDetailModel>(createEmptyEditorialDetail())
const showProductDetail = ref(false)
const selectedProductDetail = ref<ProductDetail>({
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

const normalizeEditorialId = () => String(props.editorialId ?? '').trim()

const hasDetail = computed(() => Number(detail.value.id) > 0)

const heroEyebrow = computed(() => {
  const parts = [String(detail.value.seriesName || '').trim()]
  if (Number.isFinite(Number(detail.value.volumeNo)) && Number(detail.value.volumeNo) > 0) {
    parts.push(`VOL.${detail.value.volumeNo}`)
  }

  const text = parts.filter(Boolean).join(' • ')
  return text || '生活志'
})

const headline = computed(() => {
  const title = String(detail.value.title || '').trim()
  if (title) return title
  return '风格灵感'
})

const metaText = computed(() => {
  const author = String(detail.value.author || '').trim()
  const publishTime = formatPublishTime(detail.value.publishTime)
  return [author, publishTime].filter(Boolean).join(' · ')
})

const relatedRecommendProducts = computed<RecommendProduct[]>(() =>
  detail.value.products.map((item) => ({
    id: Number(item.spuId || 0),
    name: item.name,
    price: Number(item.minPrice || 0),
    image: item.pic,
    categoryName: item.categoryPath || item.brandName || '精选商品'
  }))
)

const formatPrice = (value?: number) => {
  const price = Number(value || 0)
  return price.toFixed(2).replace(/\.00$/, '')
}

const formatPublishTime = (value?: string) => {
  const raw = String(value || '').trim()
  if (!raw) return ''

  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return raw

  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}.${month}.${day}`
}

const loadDetail = async () => {
  const editorialId = normalizeEditorialId()
  if (!editorialId) {
    detail.value = createEmptyEditorialDetail()
    loadError.value = ''
    return
  }

  loading.value = true
  loadError.value = ''
  detail.value = createEmptyEditorialDetail()

  try {
    const res = await getEditorialDetail(editorialId)
    detail.value = res.data || createEmptyEditorialDetail()
  } catch (error: any) {
    detail.value = createEmptyEditorialDetail()
    loadError.value = String(error?.message || '').trim() || '请稍后重试'
  } finally {
    loading.value = false
  }
}

const openRelatedProduct = async (product: HomeRecommendModel) => {
  const spuId = Number(product?.spuId || 0)
  if (!spuId) return

  const preview: ProductPreview = {
    spuId,
    name: product.name,
    minPrice: product.minPrice,
    pic: product.pic,
    subTitle: product.subTitle,
    categoryName: product.categoryPath || '文中商品',
    brandName: product.brandName
  }

  selectedProductDetail.value = createProductDetailPreview(preview)
  showProductDetail.value = true

  try {
    const res = await getProductDetail(spuId)
    if (res.data) {
      selectedProductDetail.value = convertToProductDetail(res.data)
    }
  } catch {
    toast('商品详情加载失败')
  }
}

const handleAddToCart = (payload: ProductDetailCartSelection) => {
  cart.addFromProductDetail(payload)
  toastSuccess('已加入购物车')
}

watch(
  () => props.editorialId,
  () => {
    void loadDetail()
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.editorial-detail-view {
  position: relative;
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $theme-gray-50;
  overflow: hidden;
}

.content {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.hero {
  position: relative;
  width: 100%;
  min-height: 540rpx;
  background: $theme-gray-100;
}

.hero-image {
  width: 100%;
  height: 540rpx;
}

.hero-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(20, 20, 20, 0.08) 0%, rgba(20, 20, 20, 0.2) 48%, rgba(20, 20, 20, 0.56) 100%);
}

.hero-content {
  position: absolute;
  left: 32rpx;
  right: 32rpx;
  bottom: 40rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  color: #ffffff;
}

.hero-eyebrow {
  font-size: 20rpx;
  font-weight: 700;
  letter-spacing: 0.28em;
  opacity: 0.92;
}

.hero-title {
  font-size: 56rpx;
  line-height: 1.16;
  font-weight: 700;
}

.hero-meta {
  font-size: 24rpx;
  opacity: 0.92;
}

.article-body {
  padding: 28rpx 32rpx calc(72rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.state-card,
.related-card__inner {
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 20rpx 48rpx rgba(15, 23, 42, 0.06);
}

.state-card {
  padding: 56rpx 40rpx;
  border-radius: 28rpx;
  text-align: center;
}

.state-title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.state-sub {
  display: block;
  margin-top: 14rpx;
  font-size: 24rpx;
  color: $theme-gray-500;
  line-height: 1.7;
}

.summary-card {
  margin-bottom: 24rpx;
}

.summary-label {
  display: block;
  margin-bottom: 10rpx;
  font-size: 20rpx;
  letter-spacing: 0.22em;
  color: $theme-gray-400;
}

.summary-text {
  display: block;
  font-size: 26rpx;
  line-height: 1.85;
  color: #4b5563;
}

.content-section {
  padding: 8rpx 4rpx 0;
}

.empty-content {
  padding: 40rpx 0 12rpx;
}

.empty-content__text {
  display: block;
  font-size: 26rpx;
  color: $theme-gray-400;
  text-align: center;
}

.text-block {
  display: block;
  margin-bottom: 26rpx;
  font-size: 31rpx;
  line-height: 1.95;
  color: #4b5563;
  white-space: pre-wrap;
}

.text-block--lead {
  font-size: 34rpx;
  line-height: 1.9;
  color: #374151;
}

.text-block--lead::first-letter {
  margin-right: 12rpx;
  font-size: 88rpx;
  line-height: 0.9;
  font-weight: 700;
  color: #1f2937;
  float: left;
}

.text-block--heading {
  margin-top: 18rpx;
  margin-bottom: 20rpx;
  font-size: 38rpx;
  line-height: 1.4;
  font-weight: 700;
  color: #111827;
  white-space: normal;
}

.image-block {
  margin: 10rpx 0 30rpx;
}

.image-block__media {
  width: 100%;
  height: 460rpx;
  background: $theme-gray-100;
  box-shadow: 0 20rpx 48rpx rgba(15, 23, 42, 0.08);
}

.image-block__caption {
  display: block;
  margin-top: 14rpx;
  padding: 0 8rpx;
  font-size: 22rpx;
  line-height: 1.7;
  color: $theme-gray-400;
  text-align: center;
}

.related-section {
  margin-top: 48rpx;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #111827;
}

.section-count {
  font-size: 24rpx;
  color: $theme-gray-400;
}

.related-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.related-card__inner {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx;
  border-radius: 24rpx;
}

.related-image {
  flex: 0 0 132rpx;
  width: 132rpx;
  height: 132rpx;
  background: $theme-gray-100;
}

.related-main {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.related-name {
  display: block;
  font-size: 30rpx;
  line-height: 1.45;
  font-weight: 700;
  color: #111827;
}

.related-sub {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: $theme-gray-400;
}

.related-price {
  display: block;
  margin-top: 16rpx;
  font-size: 34rpx;
  font-weight: 700;
  color: #111827;
  @include app-price-text;
}
</style>
