<template>
  <view class="editorial-detail-view">
    <scroll-view
      :scroll-y="verticalScrollEnabled"
      :scroll-into-view="contentScrollTarget"
      class="content"
      :show-scrollbar="false"
    >
      <view class="hero">
        <BaseImage class="hero-image" :src="detail.coverPic" mode="aspectFill" radius-preset="none" />
        <view class="hero-mask" />

        <view class="hero-content">
          <text class="hero-title">{{ headline }}</text>
          <text v-if="heroSubTitle" class="hero-subtitle">{{ heroSubTitle }}</text>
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
          <view v-if="summaryText" class="summary-card">
            <text class="summary-text">{{ summaryText }}</text>
          </view>

          <view class="content-section">
            <view v-if="!hasBodyContent" class="empty-content">
              <text class="empty-content__text">暂无正文内容</text>
            </view>

            <template v-else>
              <template v-for="block in detail.introBlocks" :key="block.id">
                <text
                  v-if="block.type === 'heading'"
                  class="text-block text-block--heading"
                >
                  {{ block.text }}
                </text>

                <text
                  v-else-if="block.type === 'paragraph'"
                  class="text-block"
                >
                  {{ block.text }}
                </text>

                <view v-else-if="block.type === 'image'" class="image-block">
                  <BaseImage class="image-block__media" :src="block.url" mode="aspectFill" radius-preset="card" />
                  <text v-if="block.caption" class="image-block__caption">{{ block.caption }}</text>
                </view>

                <view
                  v-else-if="block.products.length"
                  :id="getProductGroupAnchorId(block.id)"
                  class="product-group"
                >
                  <scroll-view
                    v-if="shouldRenderTabsBeforeBlock(block.id)"
                    scroll-x
                    class="section-tabs"
                    :show-scrollbar="false"
                  >
                    <view class="section-tabs__inner">
                      <BasePressable
                        v-for="tab in contentTabs"
                        :key="tab.key"
                        class="section-tab"
                        :class="{ 'section-tab--active': activeSectionAnchor === tab.key }"
                        :pressed-scale="0.98"
                        @click="activateSection(tab.targetId, tab.key)"
                      >
                        <text class="section-tab__text">{{ tab.title }}</text>
                      </BasePressable>
                    </view>
                  </scroll-view>

                  <view v-if="block.title" class="product-group__head">
                    <text class="product-group__title">{{ block.title }}</text>
                  </view>

                  <scroll-view
                    v-if="block.layout === 'carousel'"
                    scroll-x
                    class="product-group__carousel"
                    :show-scrollbar="false"
                  >
                    <view class="product-group__carousel-track">
                      <BasePressable
                        v-for="item in block.products"
                        :key="`${block.id}-${item.spuId}`"
                        class="product-group__card product-group__card--carousel"
                        :pressed-scale="0.99"
                        @click="openRelatedProduct(item)"
                      >
                        <BaseImage class="product-group__image" :src="item.pic" mode="aspectFill" radius-preset="card" />
                        <text class="product-group__name">{{ item.name }}</text>
                        <text class="product-group__meta">{{ item.brandName || item.categoryPath || '精选商品' }}</text>
                        <text class="product-group__price">￥{{ formatPrice(item.minPrice) }}</text>
                      </BasePressable>
                    </view>
                  </scroll-view>

                  <view
                    v-else
                    class="product-group__grid"
                    :class="{ 'product-group__grid--list': block.layout === 'list' }"
                  >
                    <BasePressable
                      v-for="item in block.products"
                      :key="`${block.id}-${item.spuId}`"
                      class="product-group__card"
                      :class="{ 'product-group__card--list': block.layout === 'list' }"
                      :pressed-scale="0.99"
                      @click="openRelatedProduct(item)"
                    >
                      <BaseImage class="product-group__image" :src="item.pic" mode="aspectFill" radius-preset="card" />
                      <view class="product-group__body">
                        <text class="product-group__name">{{ item.name }}</text>
                        <text class="product-group__meta">{{ item.brandName || item.categoryPath || '精选商品' }}</text>
                        <text class="product-group__price">￥{{ formatPrice(item.minPrice) }}</text>
                      </view>
                    </BasePressable>
                  </view>
                </view>
              </template>

              <view
                v-for="section in detail.sections"
                :id="section.anchorId"
                :key="section.id"
                class="article-section"
              >
                <view class="article-section__head">
                  <text class="article-section__title">{{ section.title }}</text>
                </view>

                <template v-for="block in section.blocks" :key="block.id">
                  <text
                    v-if="block.type === 'heading'"
                    class="text-block text-block--heading"
                  >
                    {{ block.text }}
                  </text>

                  <text
                    v-else-if="block.type === 'paragraph'"
                    class="text-block"
                  >
                    {{ block.text }}
                  </text>

                  <view v-else-if="block.type === 'image'" class="image-block">
                    <BaseImage class="image-block__media" :src="block.url" mode="aspectFill" radius-preset="card" />
                    <text v-if="block.caption" class="image-block__caption">{{ block.caption }}</text>
                  </view>

                  <view
                    v-else-if="block.products.length"
                    :id="getProductGroupAnchorId(block.id)"
                    class="product-group"
                  >
                    <scroll-view
                      v-if="shouldRenderTabsBeforeBlock(block.id)"
                      scroll-x
                      class="section-tabs"
                      :show-scrollbar="false"
                    >
                      <view class="section-tabs__inner">
                        <BasePressable
                          v-for="tab in contentTabs"
                          :key="tab.key"
                          class="section-tab"
                          :class="{ 'section-tab--active': activeSectionAnchor === tab.key }"
                          :pressed-scale="0.98"
                          @click="activateSection(tab.targetId, tab.key)"
                        >
                          <text class="section-tab__text">{{ tab.title }}</text>
                        </BasePressable>
                      </view>
                    </scroll-view>

                    <view v-if="block.title" class="product-group__head">
                      <text class="product-group__title">{{ block.title }}</text>
                    </view>

                    <scroll-view
                      v-if="block.layout === 'carousel'"
                      scroll-x
                      class="product-group__carousel"
                      :show-scrollbar="false"
                    >
                      <view class="product-group__carousel-track">
                        <BasePressable
                          v-for="item in block.products"
                          :key="`${block.id}-${item.spuId}`"
                          class="product-group__card product-group__card--carousel"
                          :pressed-scale="0.99"
                          @click="openRelatedProduct(item)"
                        >
                          <BaseImage class="product-group__image" :src="item.pic" mode="aspectFill" radius-preset="card" />
                          <text class="product-group__name">{{ item.name }}</text>
                          <text class="product-group__meta">{{ item.brandName || item.categoryPath || '精选商品' }}</text>
                          <text class="product-group__price">￥{{ formatPrice(item.minPrice) }}</text>
                        </BasePressable>
                      </view>
                    </scroll-view>

                    <view
                      v-else
                      class="product-group__grid"
                      :class="{ 'product-group__grid--list': block.layout === 'list' }"
                    >
                      <BasePressable
                        v-for="item in block.products"
                        :key="`${block.id}-${item.spuId}`"
                        class="product-group__card"
                        :class="{ 'product-group__card--list': block.layout === 'list' }"
                        :pressed-scale="0.99"
                        @click="openRelatedProduct(item)"
                      >
                        <BaseImage class="product-group__image" :src="item.pic" mode="aspectFill" radius-preset="card" />
                        <view class="product-group__body">
                          <text class="product-group__name">{{ item.name }}</text>
                          <text class="product-group__meta">{{ item.brandName || item.categoryPath || '精选商品' }}</text>
                          <text class="product-group__price">￥{{ formatPrice(item.minPrice) }}</text>
                        </view>
                      </BasePressable>
                    </view>
                  </view>
                </template>
              </view>
            </template>
          </view>

          <view v-if="remainingProducts.length" class="related-section">
            <view class="section-head">
              <text class="section-title">文中商品</text>
              <text class="section-count">{{ remainingProducts.length }}件</text>
            </view>

            <view class="related-list">
              <BasePressable
                v-for="item in remainingProducts"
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
const activeSectionAnchor = ref('')
const contentScrollTarget = ref('')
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
const heroSubTitle = computed(() => String(detail.value.subTitle || '').trim())
const summaryText = computed(() => {
  const leadText = String(detail.value.leadText || '').trim()
  if (!leadText) return ''
  if (leadText === heroSubTitle.value) return ''
  return leadText
})
const hasBodyContent = computed(() => detail.value.introBlocks.length > 0 || detail.value.sections.length > 0)
const getProductGroupAnchorId = (id: string) => `article-product-group-${id}`

const contentTabs = computed(() => {
  const tabs: Array<{ key: string; title: string; targetId: string }> = []

  const appendTabs = (blocks: EditorialDetailModel['introBlocks']) => {
    blocks.forEach((block) => {
      if (block.type !== 'product-group') return
      const title = String(block.title || '').trim()
      if (!title) return

      tabs.push({
        key: block.id,
        title,
        targetId: getProductGroupAnchorId(block.id)
      })
    })
  }

  appendTabs(detail.value.introBlocks)
  detail.value.sections.forEach((section) => appendTabs(section.blocks))

  return tabs
})

const headline = computed(() => {
  const title = String(detail.value.title || '').trim()
  if (title) return title
  return '风格灵感'
})

const firstTabbedBlockId = computed(() => {
  for (const block of detail.value.introBlocks) {
    if (block.type === 'product-group' && block.products.length) return block.id
  }

  for (const section of detail.value.sections) {
    for (const block of section.blocks) {
      if (block.type === 'product-group' && block.products.length) return block.id
    }
  }

  return ''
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

const referencedProductIds = computed(() => {
  const ids = new Set<number>()

  const appendIds = (blocks: EditorialDetailModel['introBlocks']) => {
    blocks.forEach((block) => {
      if (block.type !== 'product-group') return
      block.spuIds.forEach((spuId) => {
        if (spuId > 0) ids.add(spuId)
      })
    })
  }

  appendIds(detail.value.introBlocks)
  detail.value.sections.forEach((section) => appendIds(section.blocks))

  return ids
})

const remainingProducts = computed(() =>
  detail.value.products.filter((item) => !referencedProductIds.value.has(Number(item.spuId || 0)))
)

const formatPrice = (value?: number) => {
  const price = Number(value || 0)
  return price.toFixed(2).replace(/\.00$/, '')
}

const activateSection = (anchorId: string, anchor: string) => {
  activeSectionAnchor.value = anchor
  contentScrollTarget.value = anchorId
}

const shouldRenderTabsBeforeBlock = (blockId: string) =>
  !!contentTabs.value.length && !!firstTabbedBlockId.value && firstTabbedBlockId.value === blockId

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

watch(
  () => contentTabs.value,
  (tabs) => {
    activeSectionAnchor.value = tabs[0]?.key || ''
    contentScrollTarget.value = ''
  },
  { deep: true }
)
</script>

<style lang="scss" scoped>
.editorial-detail-view {
  position: relative;
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $app-surface;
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

.hero-title {
  font-size: 56rpx;
  line-height: 1.16;
  font-weight: 700;
}

.hero-subtitle {
  font-size: 24rpx;
  line-height: 1.7;
  opacity: 0.92;
}

.article-body {
  padding: 28rpx 32rpx calc(72rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.state-card,
.related-card__inner {
  background: $app-surface;
  border: 1rpx solid var(--app-field-bg);
  box-shadow: none;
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
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid var(--app-field-bg);
}

.summary-text {
  display: block;
  font-size: 26rpx;
  line-height: 1.85;
  color: #4b5563;
}

.section-tabs {
  margin: 0 -4rpx 18rpx;
  padding: 0 4rpx 12rpx;
}

.section-tabs__inner {
  display: inline-flex;
  align-items: center;
  gap: 18rpx;
  min-width: 100%;
}

.section-tab {
  flex-shrink: 0;
  padding: 0 6rpx 10rpx;
  border-bottom: 4rpx solid transparent;
}

.section-tab--active {
  border-bottom-color: #111827;
}

.section-tab__text {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: $theme-gray-400;
  white-space: nowrap;
}

.section-tab--active .section-tab__text {
  color: #111827;
}

.content-section {
  padding: 8rpx 4rpx 0;
}

.article-section {
  margin-top: 40rpx;
  scroll-margin-top: 24rpx;
}

.article-section__head {
  margin-bottom: 18rpx;
}

.article-section__title {
  display: block;
  font-size: 42rpx;
  line-height: 1.3;
  font-weight: 700;
  color: #111827;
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
  background: var(--app-field-bg);
  box-shadow: none;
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

.product-group {
  margin: 18rpx 0 34rpx;
}

.product-group__head {
  margin-bottom: 18rpx;
}

.product-group__title {
  display: block;
  font-size: 30rpx;
  line-height: 1.4;
  font-weight: 700;
  color: #111827;
}

.product-group__carousel {
  margin: 0 -4rpx;
}

.product-group__carousel-track {
  display: inline-flex;
  gap: 20rpx;
  padding: 4rpx;
}

.product-group__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20rpx;
}

.product-group__grid--list {
  grid-template-columns: 1fr;
}

.product-group__card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 18rpx 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  border-bottom: 1rpx solid var(--app-field-bg);
}

.product-group__card--carousel {
  width: 280rpx;
  flex-shrink: 0;
  padding: 0;
  border-bottom: 0;
}

.product-group__card--list {
  flex-direction: row;
  align-items: center;
}

.product-group__image {
  width: 100%;
  height: 240rpx;
  background: var(--app-field-bg);
}

.product-group__card--list .product-group__image {
  width: 180rpx;
  height: 180rpx;
  flex-shrink: 0;
}

.product-group__body {
  min-width: 0;
  flex: 1;
}

.product-group__name {
  display: block;
  font-size: 28rpx;
  line-height: 1.45;
  font-weight: 700;
  color: #111827;
}

.product-group__meta {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  line-height: 1.6;
  color: $theme-gray-400;
}

.product-group__price {
  display: block;
  margin-top: 14rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: #111827;
  @include app-price-text;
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
  gap: 0;
}

.related-card__inner {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 20rpx 0;
  border-radius: 0;
  border-bottom: 1rpx solid var(--app-field-bg);
}

.related-image {
  flex: 0 0 132rpx;
  width: 132rpx;
  height: 132rpx;
  background: var(--app-field-bg);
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
