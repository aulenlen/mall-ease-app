<template>
  <BasePagingView
    ref="paging"
    v-model="dataList"
    :topOffset="resolvedTopOffset"
    :top-offset-animated="false"
    :default-page-size="10"
    class="home-view"
    @query="queryList"
    @scroll="onScroll"
  >
    <HomeBanner :banners="homeData.banners" @open="openBannerPage" />
    <KingKongGrid :categories="homeData.navCategories" @click="openCategoryPage" />

    <FlashSaleSection
      v-if="homeData.flashData"
      :products="homeData.flashData.products || []"
      :startTime="flashStartTime"
      :endTime="flashEndTime"
      :timeStatus="homeData.flashData.timeStatus"
      :serverTime="homeData.flashData.serverTime"
      @open="openFlashPage"
      @click="openFlashProduct"
    />

    <EditorialCard
      v-if="homeData.articles && homeData.articles.length > 0"
      :editorial="homeData.articles[0]"
      @click="openEditorialPage"
    />

    <view class="collection-header">
      <text class="collection-title">精选推荐</text>
      <BaseIconButton size="64rpx" radius="var(--app-radius-pill)" @click="toggleViewMode">
        <AppIcon :name="viewMode === 'grid' ? 'layout-grid' : 'list'" :size="20" :strokeWidth="1.5" />
      </BaseIconButton>
    </view>

    <view class="product-grid" :class="{ 'single-column': viewMode === 'list' }">
      <ProductItem
        v-for="item in dataList"
        :key="item.spuId"
        :product="item"
        :layout="viewMode"
        @click="onProductClick(item)"
      >
        <template #footer-action>
          <BaseIconButton
            :size="viewMode === 'list' ? '56rpx' : '48rpx'"
            radius="var(--app-radius-pill)"
            bg-color="#000"
            active-bg-color="#111"
            :pressed-scale="0.95"
            @click.stop="quickAddToCart(item)"
          >
            <AppIcon :name="viewMode === 'list' ? 'shopping-bag' : 'plus'" :size="14" color="#fff" />
          </BaseIconButton>
        </template>
      </ProductItem>
    </view>
  </BasePagingView>

  <ProductDetailView
    :visible="showProductDetail"
    :product="selectedProductDetail"
    :recommend-products="recommendProducts"
    @close="showProductDetail = false"
    @add-to-cart="handleAddToCart"
  />
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import BasePagingView from '@/components/base/BasePagingView.vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import EditorialCard from '@/components/ui/EditorialCard.vue'
import FlashSaleSection from '@/components/ui/FlashSaleSection.vue'
import HomeBanner from '@/components/ui/HomeBanner.vue'
import KingKongGrid from '@/components/ui/KingKongGrid.vue'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import ProductItem from '@/components/ui/ProductItem.vue'
import { getHomeData } from '@/api/home'
import {
  createEmptyHomePageModel,
  type HomeArticleModel,
  type HomeCategoryModel,
  type HomeFlashProductModel,
  type HomePageModel,
  type HomeRecommendModel
} from '@/api/home.mapper'
import { getProductDetail } from '@/api/product.api'
import { convertToProductDetail, createProductDetailPreview, type ProductPreview } from '@/api/product.mapper'
import type { ProductDetail, ProductDetailCartSelection, RecommendProduct } from '@/api/product.types'
import { toast, toastSuccess } from '@/utils/feedback'
import { useCartStore } from '@/stores/cart'

const props = defineProps<{
  topOffset?: string
}>()

const emit = defineEmits<{
  (e: 'scroll', ev: any): void
  (e: 'open-flash'): void
  (e: 'open-flash-product', payload: { sessionId: number; product: HomeFlashProductModel }): void
  (e: 'open-banner', banner: import('@/api/home.mapper').HomeBannerModel): void
  (e: 'open-category', categoryId: number): void
  (e: 'open-editorial', editorialId: string): void
}>()

const resolvedTopOffset = computed(() => props.topOffset ?? '0px')
const viewMode = ref<'grid' | 'list'>('grid')
const paging = ref(null)
const dataList = ref<HomeRecommendModel[]>([])
const isHomeDataLoaded = ref(false)
const showProductDetail = ref(false)
const detailLoading = ref(false)
const recommendProducts = ref<RecommendProduct[]>([])
const cart = useCartStore()

const homeData = reactive<HomePageModel>(createEmptyHomePageModel())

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

const flashStartTime = computed(() => {
  if (homeData.flashData?.startTime) {
    return new Date(homeData.flashData.startTime).getTime()
  }
  return 0
})

const flashEndTime = computed(() => {
  if (homeData.flashData?.endTime) {
    return new Date(homeData.flashData.endTime).getTime()
  }
  return 0
})

const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'grid' ? 'list' : 'grid'
}

const openFlashPage = () => {
  emit('open-flash')
}

const openFlashProduct = (product: HomeFlashProductModel) => {
  const sessionId = Number(homeData.flashData?.sessionId || 0)
  const spuId = Number(product?.spuId || 0)
  if (!sessionId || !spuId) return
  emit('open-flash-product', { sessionId, product })
}

const openBannerPage = (banner: import('@/api/home.mapper').HomeBannerModel) => {
  if (!banner) return
  emit('open-banner', banner)
}

const openEditorialPage = (editorial: HomeArticleModel) => {
  const editorialId = Number(editorial?.id || 0)
  if (!editorialId) return
  emit('open-editorial', String(editorialId))
}

const openCategoryPage = (category: HomeCategoryModel) => {
  const categoryId = Number(category?.id || 0)
  if (!categoryId) return
  emit('open-category', categoryId)
}

const quickAddToCart = (product: HomeRecommendModel) => {
  const spuId = Number(product.spuId)
  if (!spuId) return
  cart.addFromProductCard(product, 1)
  toastSuccess('已加入购物车')
}

const loadHomeData = async () => {
  try {
    const res = await getHomeData()
    const nextHomeData = res.data || createEmptyHomePageModel()
    Object.assign(homeData, nextHomeData)
    dataList.value = nextHomeData.recommendProducts
    isHomeDataLoaded.value = true
  } catch (error) {
    console.error('加载首页数据失败:', error)
    isHomeDataLoaded.value = true
  }
}

const onScroll = (e: any) => {
  emit('scroll', e)
}

const queryList = async (pageNo: number) => {
  if (pageNo === 1 || !isHomeDataLoaded.value) {
    await loadHomeData()
  }

  if (pageNo === 1) {
    ;(paging.value as any)?.complete(dataList.value)
    return
  }

  ;(paging.value as any)?.complete([])
}

const openProductDetail = async (preview: ProductPreview) => {
  if (!preview?.spuId) return

  try {
    detailLoading.value = true
    showProductDetail.value = true
    selectedProductDetail.value = createProductDetailPreview(preview)

    const res = await getProductDetail(preview.spuId)
    if (res.data) {
      selectedProductDetail.value = convertToProductDetail(res.data)
    }
  } catch (error) {
    console.error('[Home] 获取商品详情失败:', error)
    toast('加载失败')
  } finally {
    detailLoading.value = false
  }
}

const openProductDetailBySpuId = async (spuId: number | string) => {
  const normalizedId = Number(spuId || 0)
  if (!normalizedId) return

  await openProductDetail({
    spuId: normalizedId,
    name: '',
    minPrice: 0,
    pic: '',
    subTitle: '',
    categoryName: 'Banner',
    brandName: ''
  })
}

const onProductClick = async (item: HomeRecommendModel) => {
  await openProductDetail({
    spuId: item.spuId,
    name: item.name,
    minPrice: item.minPrice,
    pic: item.pic,
    subTitle: item.subTitle,
    categoryName: '精选推荐',
    brandName: item.brandName
  })
}

const handleAddToCart = (payload: ProductDetailCartSelection) => {
  cart.addFromProductDetail(payload)
  toastSuccess('已加入购物车')
}

const getHomeRecommendProducts = () => dataList.value

defineExpose({ openProductDetail, openProductDetailBySpuId, getHomeRecommendProducts })
</script>

<style lang="scss" scoped>
.home-view {
  width: 100%;
  height: 100%;
}

.collection-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx 32rpx 24rpx;
  background: $app-surface;
}

.collection-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #333;
}

.product-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 24rpx 0;
  padding: 0 32rpx 40rpx;

  > .product-item {
    width: 48%;
  }

  &.single-column {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  &.single-column > .product-item {
    width: 100%;
  }
}
</style>
