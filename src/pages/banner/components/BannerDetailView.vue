<template>
  <view
    class="banner-detail-view"
    :class="{ 'is-gesture-tracking': isEdgeTracking }"
    :style="pageStyle"
    @touchstart="edgeSwipe.onTouchStart"
    @touchmove="edgeSwipe.onTouchMove"
    @touchend="edgeSwipe.onTouchEnd"
    @touchcancel="edgeSwipe.onTouchEnd"
  >
    <scroll-view
      :scroll-y="verticalScrollEnabled"
      class="content"
      :show-scrollbar="false"
      :scroll-top="scrollTopTarget"
      scroll-with-animation
      @scroll="handleScroll"
    >
      <view v-if="hasDetail" class="hero">
        <BaseImage
          class="hero-image"
          :src="detail.coverPic"
          mode="aspectFill"
          radius-preset="none"
          filter="brightness(0.9)"
        />
        <view class="hero-mask" />

        <view class="hero-content">
          <text v-if="detail.tag" class="hero-tag">{{ detail.tag }}</text>
          <text class="hero-title">{{ detail.storyTitle }}</text>
        </view>
      </view>

      <view class="body">
        <view v-if="!hasDetail" class="state-card">
          <text class="state-title">专题暂未就绪</text>
          <text class="state-sub">请返回首页重新选择一个 Banner 进入</text>
        </view>

        <template v-else>
          <view v-if="detail.sections.length" class="story-tabs">
            <scroll-view scroll-x class="story-tabs__scroll" :show-scrollbar="false">
              <view class="story-tabs__track">
                <BasePressable
                  v-for="section in detail.sections"
                  :key="section.id"
                  class="story-tab"
                  :class="{ 'story-tab--active': activeSectionId === section.id }"
                  :pressed-scale="0.98"
                  @click="scrollToSection(section.id)"
                >
                  <text class="story-tab__title">{{ section.title }}</text>
                  <view class="story-tab__indicator" />
                </BasePressable>
              </view>
            </scroll-view>
          </view>

          <view class="story-sections">
            <view
              v-for="section in detail.sections"
              :id="getSectionAnchorId(section.id)"
              :key="section.id"
              class="story-section"
            >
              <view v-if="section.type === 'highlight'" class="highlight-card">
                <text class="highlight-card__title">{{ section.title }}</text>
              </view>

              <view v-else class="section-head">
                <view class="section-head__marker" />
                <text class="section-head__title">{{ section.title }}</text>
              </view>

              <view v-if="section.type === 'banner'" class="story-banner">
                <BaseImage
                  class="story-banner__image"
                  :src="section.bannerImage || detail.coverPic"
                  mode="aspectFill"
                  radius-preset="card"
                />
                <view class="story-banner__mask" />
                <view class="story-banner__content">
                  <text class="story-banner__title">{{ section.bannerTitle }}</text>
                </view>
              </view>

              <view class="product-grid">
                <ProductItem
                  v-for="item in section.products"
                  :key="`${section.id}-${item.spuId}`"
                  :product="item"
                  layout="grid"
                  @click="handleProductClick(item)"
                >
                  <template #footer-action>
                    <BaseIconButton
                      size="52rpx"
                      radius="var(--app-radius-pill)"
                      bg-color="#111827"
                      active-bg-color="#000000"
                      :pressed-scale="0.95"
                      @click.stop="quickAddToCart(item)"
                    >
                      <AppIcon name="plus" :size="14" color="#ffffff" />
                    </BaseIconButton>
                  </template>
                </ProductItem>
              </view>
            </view>
          </view>
        </template>
      </view>
    </scroll-view>

    <ProductDetailView
      :visible="showProductDetail"
      :product="selectedProductDetail"
      :recommend-products="recommendProducts"
      @close="showProductDetail = false"
      @add-to-cart="handleAddToCart"
    />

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
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import ProductItem from '@/components/ui/ProductItem.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { getHomeData } from '@/api/home'
import { toBannerStoryDetailModel } from '@/api/banner.mapper'
import type { BannerStoryDetailModel } from '@/api/banner.types'
import { getProductDetail } from '@/api/product.api'
import { convertToProductDetail, createProductDetailPreview, type ProductPreview } from '@/api/product.mapper'
import type { HomeRecommendModel } from '@/api/home.mapper'
import type { ProductDetail, ProductDetailCartSelection, RecommendProduct } from '@/api/product.types'
import { buildUrl, navigateBackOrReLaunch } from '@/utils/auth'
import { createEdgeSwipeClose } from '@/utils/edgeSwipeClose'
import { toast, toastSuccess } from '@/utils/feedback'
import { provideSwipeGestureTracking, useSwipeGestureTracking } from '@/utils/swipeGesture'
import { useCartStore } from '@/stores/cart'

const SECTION_OFFSET = 118

const props = withDefaults(
  defineProps<{
    bannerId: string | number
    embed?: boolean
  }>(),
  {
    embed: false
  }
)

const instance = getCurrentInstance()
const cart = useCartStore()
const loading = ref(false)
const dragOffsetX = ref(0)
const isEdgeTracking = ref(false)
const isEdgeSwiping = ref(false)
const detail = ref<BannerStoryDetailModel>(toBannerStoryDetailModel(props.bannerId))
const activeSectionId = ref('')
const sectionOffsets = ref<Record<string, number>>({})
const currentScrollTop = ref(0)
const scrollTopTarget = ref(0)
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

let measureTimerA: ReturnType<typeof setTimeout> | null = null
let measureTimerB: ReturnType<typeof setTimeout> | null = null

provideSwipeGestureTracking(isEdgeTracking)

const parentSwipeTracking = useSwipeGestureTracking()
const verticalScrollEnabled = computed(() => !parentSwipeTracking.value && !isEdgeTracking.value)

const hasDetail = computed(() => !!String(detail.value.id || '').trim())

const getWindowWidth = () => {
  try {
    return Number(uni.getSystemInfoSync().windowWidth) || 375
  } catch {
    return 375
  }
}

const resetEdgeState = () => {
  isEdgeTracking.value = false
  isEdgeSwiping.value = false
  dragOffsetX.value = 0
}

const handleBack = () => {
  resetEdgeState()
  if (props.embed) return
  navigateBackOrReLaunch(buildUrl('/pages/home/index', { tab: 'Home' }))
}

const edgeSwipe = createEdgeSwipeClose({
  enabled: () => !props.embed,
  getWidthPx: () => getWindowWidth(),
  onTrackingChange: (tracking) => {
    isEdgeTracking.value = tracking
    if (!tracking) dragOffsetX.value = 0
  },
  onDrag: (dx) => {
    isEdgeSwiping.value = dx > 0
    dragOffsetX.value = dx
  },
  onClose: () => handleBack()
})

const pageStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {}
  if (!isEdgeSwiping.value) return style

  style.transform = `translateX(${dragOffsetX.value}px)`
  style.transition = 'none'
  style.touchAction = 'none'
  return style
})

const mergedProducts = computed<HomeRecommendModel[]>(() => {
  const usedIds = new Set<number>()
  const list: HomeRecommendModel[] = []

  detail.value.sections.forEach((section) => {
    section.products.forEach((item) => {
      if (usedIds.has(item.spuId)) return
      usedIds.add(item.spuId)
      list.push(item)
    })
  })

  return list
})

const recommendProducts = computed<RecommendProduct[]>(() =>
  mergedProducts.value.map((item) => ({
    id: Number(item.spuId || 0),
    name: item.name,
    price: Number(item.minPrice || 0),
    image: item.pic,
    categoryName: item.categoryPath || item.brandName || detail.value.title || '精选商品'
  }))
)

const getSectionAnchorId = (id: string) => `banner-story-section-${id}`

const clearMeasureTimers = () => {
  if (measureTimerA) clearTimeout(measureTimerA)
  if (measureTimerB) clearTimeout(measureTimerB)
  measureTimerA = null
  measureTimerB = null
}

const updateActiveSection = (scrollTop: number) => {
  const sections = detail.value.sections
  if (!sections.length) {
    activeSectionId.value = ''
    return
  }

  const threshold = scrollTop + SECTION_OFFSET
  let nextId = sections[0].id

  sections.forEach((section) => {
    const offset = Number(sectionOffsets.value[section.id] || 0)
    if (threshold >= offset) nextId = section.id
  })

  activeSectionId.value = nextId
}

const measureSections = () => {
  const proxy = instance?.proxy
  const sections = detail.value.sections
  if (!proxy || !sections.length) return

  const query = uni.createSelectorQuery().in(proxy)
  query.select('.content').boundingClientRect()
  sections.forEach((section) => {
    query.select(`#${getSectionAnchorId(section.id)}`).boundingClientRect()
  })

  query.exec((result) => {
    const list = Array.isArray(result) ? result : []
    const containerRect = list[0]
    if (!containerRect) return

    const nextOffsets: Record<string, number> = {}
    sections.forEach((section, index) => {
      const rect = list[index + 1]
      if (!rect) return
      nextOffsets[section.id] = Math.max(0, Number(rect.top || 0) - Number(containerRect.top || 0))
    })

    sectionOffsets.value = nextOffsets
    updateActiveSection(Number(currentScrollTop.value || 0))
  })
}

const scheduleMeasureSections = async () => {
  clearMeasureTimers()
  await nextTick()
  measureSections()
  measureTimerA = setTimeout(measureSections, 120)
  measureTimerB = setTimeout(measureSections, 320)
}

const resetViewState = async () => {
  activeSectionId.value = detail.value.sections[0]?.id || ''
  currentScrollTop.value = 0
  scrollTopTarget.value = 0
  await scheduleMeasureSections()
}

const loadDetail = async () => {
  const bannerId = String(props.bannerId ?? '').trim()
  detail.value = toBannerStoryDetailModel(bannerId)
  await resetViewState()
  if (!bannerId) return

  loading.value = true
  try {
    const res = await getHomeData()
    detail.value = toBannerStoryDetailModel(bannerId, res.data?.banners || [], res.data?.recommendProducts || [])
    await resetViewState()
  } catch (error) {
    console.error('[Banner] 获取专题详情失败:', error)
  } finally {
    loading.value = false
  }
}

const handleScroll = (e: any) => {
  const nextTop = Number(e?.detail?.scrollTop ?? 0)
  currentScrollTop.value = nextTop
  updateActiveSection(nextTop)
}

const scrollToSection = (id: string) => {
  activeSectionId.value = id
  const target = Math.max(0, Number(sectionOffsets.value[id] || 0) - SECTION_OFFSET)
  scrollTopTarget.value = target
}

const quickAddToCart = (product: HomeRecommendModel) => {
  if (!product?.spuId) return
  cart.addFromProductCard(product, 1)
  toastSuccess('已加入购物车')
}

const openProductDetail = async (preview: ProductPreview) => {
  if (!preview?.spuId) return

  showProductDetail.value = true
  selectedProductDetail.value = createProductDetailPreview(preview)

  try {
    const res = await getProductDetail(preview.spuId)
    if (res.data) {
      selectedProductDetail.value = convertToProductDetail(res.data)
    }
  } catch (error) {
    console.error('[Banner] 获取商品详情失败:', error)
    toast('商品详情加载失败')
  }
}

const handleProductClick = async (product: HomeRecommendModel) => {
  await openProductDetail({
    spuId: product.spuId,
    name: product.name,
    minPrice: product.minPrice,
    pic: product.pic,
    subTitle: product.subTitle,
    categoryName: product.categoryPath || detail.value.title || '精选商品',
    brandName: product.brandName
  })
}

const handleAddToCart = (payload: ProductDetailCartSelection) => {
  cart.addFromProductDetail(payload)
  toastSuccess('已加入购物车')
}

watch(
  () => props.bannerId,
  () => {
    void loadDetail()
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  resetEdgeState()
  clearMeasureTimers()
})
</script>

<style lang="scss" scoped>
.banner-detail-view {
  position: relative;
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $app-surface;
  overflow: hidden;

  &.is-gesture-tracking {
    @include app-swipe-scroll-lock;
  }
}

.content {
  flex: 1;
  height: 100%;
  min-height: 0;
  background: $app-surface;
}

.hero {
  position: relative;
  width: 100%;
  height: 560rpx;
  background: var(--app-field-bg);
}

.hero-image {
  width: 100%;
  height: 100%;
}

.hero-mask {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(15, 23, 42, 0.04) 0%, rgba(15, 23, 42, 0.12) 42%, rgba(15, 23, 42, 0.5) 100%);
}

.hero-content {
  position: absolute;
  left: 32rpx;
  right: 32rpx;
  bottom: 36rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  color: #ffffff;
}

.hero-tag {
  display: block;
  font-size: 20rpx;
  font-weight: 700;
  letter-spacing: 0.16em;
  opacity: 0.92;
}

.hero-title {
  display: block;
  max-width: 520rpx;
  font-size: 36rpx;
  line-height: 1.35;
  font-weight: 700;
  color: #ffffff;
}

.body {
  padding: 0 32rpx calc(72rpx + var(--app-safe-bottom));
  box-sizing: border-box;
  background: $app-surface;
}

.state-card {
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 20rpx 48rpx rgba(15, 23, 42, 0.06);
}

.state-card {
  margin-top: 48rpx;
  padding: 64rpx 40rpx;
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
  line-height: 1.7;
  color: $theme-gray-500;
}

.story-tabs {
  position: sticky;
  top: 0;
  z-index: 4;
  margin: 0 -32rpx;
  background: $app-surface;
  border-bottom: 1rpx solid var(--app-field-bg);
}

.story-tabs__scroll {
  white-space: nowrap;
}

.story-tabs__track {
  display: inline-flex;
  min-width: 100%;
  padding: 0 24rpx;
  box-sizing: border-box;
}

.story-tab {
  position: relative;
  min-width: 156rpx;
  padding: 24rpx 8rpx 20rpx;
  color: $theme-gray-400;
}

.story-tab__title {
  font-size: 26rpx;
  font-weight: 600;
  color: inherit;
}

.story-tab__indicator {
  position: absolute;
  left: 16rpx;
  bottom: 0;
  width: 44rpx;
  height: 4rpx;
  border-radius: 999rpx;
  background: $theme-gray-900;
  opacity: 0;
  transform: scaleX(0.4);
  transform-origin: left center;
  transition: all 0.2s ease;
}

.story-tab--active {
  color: $theme-gray-900;
}

.story-tab--active .story-tab__indicator {
  opacity: 1;
  transform: scaleX(1);
}

.story-sections {
  padding-top: 8rpx;
}

.story-section {
  padding-top: 32rpx;
}

.highlight-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 8rpx 6rpx 0 24rpx;
  background: transparent;
  box-shadow: none;
}

.highlight-card::before {
  content: '';
  position: absolute;
  left: 6rpx;
  top: 14rpx;
  width: 8rpx;
  height: 28rpx;
  border-radius: 999rpx;
  background: $theme-gray-900;
}

.highlight-card__title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #333;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 8rpx 6rpx 0;
}

.section-head__marker {
  width: 8rpx;
  height: 28rpx;
  border-radius: 999rpx;
  background: $theme-gray-900;
}

.section-head__title {
  font-size: 32rpx;
  font-weight: 700;
  color: #333;
}

.story-banner {
  position: relative;
  margin-top: 20rpx;
  border-radius: var(--app-radius-md);
  overflow: hidden;
}

.story-banner__image {
  width: 100%;
  padding-bottom: 62%;
}

.story-banner__mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(135deg, rgba(17, 24, 39, 0.16) 0%, rgba(17, 24, 39, 0.72) 100%);
}

.story-banner__content {
  position: absolute;
  left: 28rpx;
  right: 28rpx;
  bottom: 28rpx;
}

.story-banner__title {
  display: block;
  font-size: 34rpx;
  line-height: 1.28;
  font-weight: 700;
  color: #ffffff;
  white-space: pre-line;
}

.product-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 24rpx 0;
  margin-top: 24rpx;
}

.product-grid > .product-item {
  width: 48%;
}

.swipe-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  background: transparent;
}
</style>
