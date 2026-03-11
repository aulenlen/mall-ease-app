<template>
  <view
    v-if="visible"
    class="search-view"
    :class="{ 'is-visible': isAnimating, 'is-gesture-tracking': isEdgeTracking }"
    :style="overlayStyle"
    @touchstart="edgeSwipe.onTouchStart"
    @touchmove="edgeSwipe.onTouchMove"
    @touchend="edgeSwipe.onTouchEnd"
    @touchcancel="edgeSwipe.onTouchEnd"
  >
    <!-- 搜索头部 -->
    <view class="search-header">
      <view class="search-bar">
        <AppIcon name="search" :size="16" color="#999" />
        <BaseInput
          class="search-input"
          v-model="query"
          placeholder="搜索商品、品类或规格..."
          :focus="visible"
          confirm-type="search"
          @confirm="handleSearch"
        />
        <BaseIconButton
          v-if="query"
          size="32rpx"
          radius="var(--app-radius-pill)"
          bg-color="#999"
          active-bg-color="#777"
          @click="clearKeyword"
        >
          <AppIcon name="x" :size="12" color="#fff" />
        </BaseIconButton>
      </view>
      <BaseTextButton
        padding="0"
        font-size="28rpx"
        font-weight="700"
        color="#1a1a1a"
        @click="handleClose"
      >
        取消
      </BaseTextButton>
    </view>

    <!-- 筛选工具栏 (新) -->
    <view class="filter-toolbar">
      <!-- 排序选项 -->
      <view class="sort-options">
        <view 
          class="sort-item" 
          :class="{ active: currentSort === 'general' }"
          @click="handleSortChange('general')"
        >综合</view>
        <view 
          class="sort-item" 
          :class="{ active: currentSort === 'sales' }"
          @click="handleSortChange('sales')"
        >销量</view>
        <view 
          class="sort-item price-sort" 
          :class="{ active: currentSort.includes('price') }"
          @click="handleSortChange('price')"
        >
          价格
          <view class="price-arrows">
            <AppIcon name="chevron-down" :size="10" class="arrow up" :class="{ active: currentSort === 'price-asc' }" style="transform: rotate(180deg);" />
            <AppIcon name="chevron-down" :size="10" class="arrow down" :class="{ active: currentSort === 'price-desc' }" />
          </view>
        </view>
      </view>

      <!-- 右侧操作 -->
      <view class="toolbar-actions">
        <!-- 视图切换 -->
        <BaseIconButton
          size="64rpx"
          radius="var(--app-radius-xs)"
          bg-color="var(--app-field-bg)"
          active-bg-color="var(--app-press-bg-strong)"
          @click="toggleViewMode"
        >
          <AppIcon :name="viewMode === 'list' ? 'layout-grid' : 'list'" :size="18" color="#333" />
        </BaseIconButton>
        <!-- 筛选按钮 -->
        <BasePillButton
          height="64rpx"
          radius="var(--app-radius-xs)"
          padding="0 16rpx"
          bg-color="var(--app-field-bg)"
          :active="isFilterOpen || hasActiveFilters"
          @click="toggleFilterSheet"
        >
          <text class="filter-pill-label">筛选</text>
          <AppIcon name="filter" :size="14" :color="isFilterOpen || hasActiveFilters ? '#fff' : '#333'" />
        </BasePillButton>
      </view>
    </view>

    <!-- 已选条件（快速取消） -->
    <view v-if="selectedGroups.length" class="selected-chips-bar">
      <scroll-view scroll-x class="selected-chips-scroll">
        <view class="selected-chips">
          <BaseChip
            v-for="group in selectedGroups"
            :key="group.key"
            size="sm"
            :selected="expandedGroupKey === group.key"
            @click="toggleSelectedGroup(group.key)"
          >
            {{ group.title }}
            <template #suffix>
              <AppIcon
                name="chevron-down"
                :size="14"
                color="#1a1a1a"
                class="selected-group-chevron"
                :style="{ transform: expandedGroupKey === group.key ? 'rotate(180deg)' : 'rotate(0)' }"
              />
            </template>
          </BaseChip>

          <BaseChip size="sm" @click="resetSearchOptions">
            重置筛选
          </BaseChip>
        </view>
      </scroll-view>

      <!-- 方案 B：分组下拉（一次仅展开一个分组） -->
      <view v-if="expandedGroup" class="selected-group-panel">
        <view class="selected-group-dropdown">
          <view class="selected-group-dropdown-inner">
            <BaseChip
              v-for="item in expandedGroup.items"
              :key="item.key"
              size="sm"
              selected
              closable
              @close="item.onRemove"
            >
              {{ item.label }}
            </BaseChip>
          </view>
        </view>
      </view>
    </view>

    <!-- 筛选面板（底部 Sheet） -->
    <BaseSheet
      v-model:open="isFilterOpen"
      :max-height-ratio="0.86"
      placement="right"
      :max-width-ratio="0.86"
      :z-index="UI_Z_INDEX.Sheet"
      :show-close="false"
    >
      <template #header>
        <text class="drawer-title">高级筛选</text>
        <BaseIconButton size="64rpx" radius="var(--app-radius-pill)" @click="closeFilterSheet">
          <AppIcon name="x" :size="20" color="#333" />
        </BaseIconButton>
      </template>

      <!-- 价格区间 -->
      <view class="filter-group">
        <text class="group-title">价格范围 (元)</text>
        <view class="price-inputs" v-if="draftFilters.price">
          <BaseInput
            type="number"
            placeholder="最低价"
            class="price-input"
            v-model="draftFilters.price.min"
            input-align="center"
            font-size="26rpx"
            color="#1a1a1a"
          />
          <view class="price-separator">-</view>
          <BaseInput
            type="number"
            placeholder="最高价"
            class="price-input"
            v-model="draftFilters.price.max"
            input-align="center"
            font-size="26rpx"
            color="#1a1a1a"
          />
        </view>
      </view>

      <view v-if="isFiltersLoading" class="filters-loading">
        <text class="filters-loading-text">正在加载筛选项...</text>
      </view>

      <template v-else>
      <!-- 品类 -->
      <view class="filter-group" v-if="filterCategories.length">
        <view class="group-header">
          <text class="group-title">品类</text>
          <BaseTextButton
            v-if="filterCategories.length > 8"
            font-size="22rpx"
            color="#999999"
            padding="8rpx"
            @click="toggleGroupExpansion('category')"
          >
            <text>{{ expandedGroups['category'] ? '收起' : '更多' }}</text>
            <AppIcon
              name="chevron-down"
              :size="12"
              color="#999"
              :style="{ transform: expandedGroups['category'] ? 'rotate(180deg)' : 'rotate(0)' }"
            />
          </BaseTextButton>
        </view>
        <view class="chip-grid">
          <BaseChip
            v-for="cat in getVisibleItems(filterCategories, 'category')"
            :key="cat.categoryId"
            :selected="draftFilters.categoryId === cat.categoryId"
            @click="toggleDraftCategoryFilter(cat.categoryId)"
          >
            {{ cat.categoryName }}
          </BaseChip>
        </view>
      </view>

      <!-- 品牌 -->
      <view class="filter-group" v-if="filterBrands && filterBrands.length">
        <view class="group-header">
          <text class="group-title">品牌</text>
          <BaseTextButton
            v-if="filterBrands.length > 8"
            font-size="22rpx"
            color="#999999"
            padding="8rpx"
            @click="toggleGroupExpansion('brands')"
          >
            <text>{{ expandedGroups['brands'] ? '收起' : '更多' }}</text>
            <AppIcon
              name="chevron-down"
              :size="12"
              color="#999"
              :style="{ transform: expandedGroups['brands'] ? 'rotate(180deg)' : 'rotate(0)' }"
            />
          </BaseTextButton>
        </view>
        <view class="chip-grid">
          <BaseChip
            v-for="brand in getVisibleItems(filterBrands, 'brands')"
            :key="brand.brandId"
            :selected="draftFilters.brandIds?.includes(brand.brandId)"
            @click="toggleDraftBrandFilter(brand.brandId)"
          >
            {{ brand.brandName }}
          </BaseChip>
        </view>
      </view>

      <!-- 属性筛选（后端聚合返回：attrId -> values） -->
      <view v-for="attr in filterAttrs" :key="attr.attrId" class="filter-group">
        <view class="group-header">
          <text class="group-title">{{ attr.attrName }}</text>
          <BaseTextButton
            v-if="attr.values.length > 8"
            font-size="22rpx"
            color="#999999"
            padding="8rpx"
            @click="toggleGroupExpansion(getAttrGroupKey(attr.attrId))"
          >
            <text>{{ expandedGroups[getAttrGroupKey(attr.attrId)] ? '收起' : '更多' }}</text>
            <AppIcon
              name="chevron-down"
              :size="12"
              color="#999"
              :style="{ transform: expandedGroups[getAttrGroupKey(attr.attrId)] ? 'rotate(180deg)' : 'rotate(0)' }"
            />
          </BaseTextButton>
        </view>
        <view class="chip-grid">
          <BaseChip
            v-for="item in getVisibleItems(attr.values, getAttrGroupKey(attr.attrId))"
            :key="item.value"
            :selected="(draftFilters.attrValues?.[String(attr.attrId)] ?? []).includes(item.value)"
            @click="toggleDraftAttrValue(attr.attrId, item.value)"
          >
            {{ item.value }}
          </BaseChip>
        </view>
      </view>
      </template>

      <template #footer>
        <view class="drawer-footer">
          <BaseButton :custom-style="{ flex: '1' }" variant="secondary" @click="resetDraftFilters">
            重置
          </BaseButton>
          <BaseButton :custom-style="{ flex: '1' }" variant="primary" @click="applyFilters">
            查看结果
          </BaseButton>
        </view>
      </template>
    </BaseSheet>

    <!-- 内容区域 -->
    <BasePagingView
      ref="paging"
      v-model="allProducts"
      :fixed="false"
      :auto="false"
      :default-page-size="DEFAULT_PAGE_SIZE"
      class="content-scroll"
      @query="queryList"
    >
      <!-- 默认状态：历史 + 热门 -->
      <template v-if="!isSearchMode && !query && !hasActiveFilters">
        <!-- 搜索历史 -->
        <view v-if="searchHistory.length" class="section">
          <view class="section-header">
            <text class="section-title">最近搜索</text>
            <BaseIconButton size="56rpx" radius="var(--app-radius-pill)" @click="clearHistory">
              <AppIcon name="trash-2" :size="14" color="#999" />
            </BaseIconButton>
          </view>
          <view class="chip-grid">
            <BaseChip
              v-for="item in searchHistory"
              :key="item"
              size="sm"
              @click="applySearchTerm(item)"
            >
              {{ item }}
            </BaseChip>
          </view>
        </view>

        <!-- 热门搜索 -->
        <view class="section">
          <view class="section-header">
            <AppIcon name="flame" :size="14" color="#a8a29e" />
            <text class="section-title">热门推荐</text>
          </view>
          <view class="chip-grid">
            <BaseChip
              v-for="(item, idx) in hotSearches"
              :key="item"
              size="sm"
              :selected="idx < 3"
              @click="applySearchTerm(item)"
            >
              {{ item }}
            </BaseChip>
          </view>
        </view>
      </template>
 
      <!-- 搜索结果 / 推荐列表 -->
      <view class="result-container">
        <view class="result-header" v-if="query || hasActiveFilters || isSearchMode">
          <text class="result-count">
            {{ query || hasActiveFilters ? ('找到 ' + totalProducts + ' 件商品') : ('全部商品 ' + totalProducts + ' 件') }}
          </text>
        </view>
        <view class="result-header" v-else>
           <text class="result-count" style="font-weight: 700; color: #333; font-size: 28rpx;">猜你喜欢</text>
        </view>

        <!-- 单列列表视图 -->
        <view v-if="filteredProducts.length && viewMode === 'list'" class="result-list">
          <BasePressable
            v-for="product in filteredProducts"
            :key="product.spuId"
            class="result-item"
            :pressed-scale="1"
            radius="var(--app-radius-md)"
            pressed-bg-color="var(--app-press-bg-soft)"
            @click="selectProduct(product)"
          >
            <view class="item-image-wrapper">
              <image class="product-image" :src="product.pic" mode="aspectFill" />
              <view v-if="product.spuId % 3 === 0" class="item-tag hot">热销</view>
            </view>
            <view class="product-info">
              <view class="info-header">
                <text class="category-tag">{{ product.categoryName || '精选' }}</text>
                <BaseIconButton
                  size="40rpx"
                  radius="var(--app-radius-pill)"
                  bg-color="transparent"
                  active-bg-color="var(--app-press-bg-strong)"
                  @click.stop="toggleFavorite(product)"
                >
                  <AppIcon name="heart" :size="14" :color="isFavorite(product.spuId) ? '#ef4444' : '#999'" />
                </BaseIconButton>
              </view>
              <text class="product-name">
                <template v-for="(part, idx) in highlightName(product.name)" :key="idx">
                  <text :class="{ highlight: part.isMatch }">{{ part.text }}</text>
                </template>
              </text>
              <view class="product-bottom">
                 <view class="price-row">
                    <text class="currency">￥</text>
                    <text class="price">{{ product.minPrice }}</text>
                    <text class="original-price" v-if="product.minPrice < 500">￥{{ (product.minPrice * 1.2).toFixed(0) }}</text>
                 </view>
                  <BaseIconButton
                    size="56rpx"
                    radius="var(--app-radius-pill)"
                    bg-color="#000"
                    active-bg-color="#111"
                    :pressed-scale="0.95"
                    @click.stop="quickAddToCart(product)"
                  >
                     <AppIcon name="shopping-bag" :size="14" color="#fff" />
                  </BaseIconButton>
              </view>
            </view>
          </BasePressable>
        </view>

        <!-- 双列网格视图 -->
        <view v-if="filteredProducts.length && viewMode === 'grid'" class="result-grid">
          <BasePressable
            v-for="product in filteredProducts"
            :key="product.spuId"
            class="grid-item"
            :pressed-scale="0.98"
            @click="selectProduct(product)"
          >
            <view class="grid-image-wrapper">
              <image class="grid-image" :src="product.pic" mode="aspectFill" />
              <!-- 左上角标签 Mock -->
              <view v-if="product.spuId % 3 === 0" class="tag-badge hot">热销</view>
              <view v-if="product._matchType === 'spec'" class="tag-badge match">规格匹配</view>
              
              <!-- 右上角收藏 -->
              <BaseIconButton
                class="grid-like"
                size="56rpx"
                radius="var(--app-radius-pill)"
                bg-color="rgba(255, 255, 255, 0.9)"
                active-bg-color="rgba(255, 255, 255, 1)"
                :pressed-scale="0.95"
                @click.stop="toggleFavorite(product)"
              >
                <AppIcon name="heart" :size="14" :color="isFavorite(product.spuId) ? '#ef4444' : '#333'" />
              </BaseIconButton>
            </view>
            <view class="grid-info">
              <view class="brand-row">
                 <text class="brand-name">{{ product.brandName || '自营' }}</text>
                 <text class="grid-category">{{ product.categoryName || '精选' }}</text>
              </view>
              <text class="grid-name">{{ product.name }}</text>
              <view class="grid-bottom">
                 <text class="grid-price">￥{{ product.minPrice }}</text>
                  <BaseIconButton
                    class="grid-add"
                    size="48rpx"
                    radius="var(--app-radius-pill)"
                    bg-color="#000"
                    active-bg-color="#111"
                    @click.stop="quickAddToCart(product)"
                  >
                   <AppIcon name="plus" :size="14" color="#fff" />
                  </BaseIconButton>
              </view>
            </view>
          </BasePressable>
        </view>

      </view>

      <template #empty="{ isLoadFailed }">
        <view class="empty-state">
          <AppIcon :name="isLoadFailed ? 'rotate-ccw' : 'search'" :size="32" color="#d1d5db" />
          <text class="empty-title">
            {{ isLoadFailed ? '加载失败' : (query || hasActiveFilters || isSearchMode ? '未找到相关商品' : '暂无推荐商品') }}
          </text>
          <text class="empty-hint">
            {{ isLoadFailed ? '网络异常，请稍后重试' : (query || hasActiveFilters || isSearchMode ? '试试调整筛选条件或换个关键词' : '可以尝试下拉刷新') }}
          </text>
          <BaseTextButton
            class="empty-action"
            padding="0"
            font-size="24rpx"
            font-weight="700"
            color="#000"
            underline
            @click="isLoadFailed ? retryLoad() : clearFilters()"
          >
            {{ isLoadFailed ? '点击重试' : (hasActiveFilters ? '清空筛选' : '刷新') }}
          </BaseTextButton>
        </view>
      </template>
    </BasePagingView>

    <ProductDetailView
      :visible="showDetail"
      :product="detailProduct"
      :recommend-products="detailRecommendProducts"
      @close="showDetail = false"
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
import { ref, computed, watch, nextTick } from 'vue'
import { createEdgeSwipeClose } from '@/utils/edgeSwipeClose'
import { toast, toastSuccess } from '@/utils/feedback'
import { checkLogin } from '@/utils/auth'
import { UI_Z_INDEX } from '@/utils/ui'
import { useCartStore } from '@/stores/cart'
import AppIcon from './AppIcon.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import BasePagingView from '@/components/base/BasePagingView.vue'
import BaseSheet from '@/components/base/BaseSheet.vue'
import BaseIconButton from '@/components/base/BaseIconButton.vue'
import BasePillButton from '@/components/base/BasePillButton.vue'
import BaseTextButton from '@/components/base/BaseTextButton.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { searchProducts, getHotSearches } from '@/api/search'
import { convertHomeRecommendToSearchProduct } from '@/api/search.mapper'
import type { SearchProductVO, ActiveFilters, SearchRequest, SearchFilterVO } from '@/api/search.types'
import type { HomeRecommendVO } from '@/api/home.types'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import type { ProductDetail, RecommendProduct } from '@/api/product.types'
import { getProductDetail } from '@/api/product.api'
import { createProductDetailPreview } from '@/api/product.mapper'
import { provideSwipeGestureTracking } from '@/utils/swipeGesture'
import { mockRecommendProducts } from '@/api/product.mock'

const props = defineProps<{
  visible: boolean
  homeRecommendProducts?: HomeRecommendVO[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

// Edge-swipe back：从左侧边缘右滑关闭 SearchView（更贴近原生手势后退）
const dragOffsetX = ref(0)
const isEdgeTracking = ref(false)
const isEdgeSwiping = ref(false)

provideSwipeGestureTracking(isEdgeTracking)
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
  onTrackingChange: (tracking) => {
    isEdgeTracking.value = tracking
    if (!tracking) dragOffsetX.value = 0
  },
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
    transition: 'none',
    touchAction: 'none'
  }
})

// 动画状态
const isAnimating = ref(false)
const isFilterOpen = ref(false)

const paging = ref<any>(null)
const DEFAULT_PAGE_SIZE = 20
// 默认推荐（非“搜索模式”）展示数量
const DEFAULT_RECOMMEND_LIMIT = 10

// 视图模式: 'grid' 双列 | 'list' 单列
const viewMode = ref<'list' | 'grid'>('grid')

const cart = useCartStore()

const favoriteSpuIds = ref<Set<number>>(new Set())
const isFavorite = (spuId: number) => favoriteSpuIds.value.has(Number(spuId))

const toggleFavorite = (product: SearchProductVO) => {
  if (!checkLogin()) return
  const spuId = Number(product.spuId)
  if (!spuId) return

  const next = new Set(favoriteSpuIds.value)
  if (next.has(spuId)) {
    next.delete(spuId)
    toast('已取消收藏')
  } else {
    next.add(spuId)
    toastSuccess('已收藏')
  }
  favoriteSpuIds.value = next
}

const quickAddToCart = (product: SearchProductVO) => {
  const spuId = Number(product.spuId)
  if (!spuId) return
  cart.addFromProductCard(product, 1)
  toastSuccess('已加入购物车')
}

// 排序状态
const currentSort = ref('general') // general, price-asc, price-desc, sales

let searchSessionId = 0
const startNewSearchSession = () => {
  searchSessionId += 1
}

const reloadList = async (animate: boolean = false) => {
  startNewSearchSession()
  totalProducts.value = 0
  await nextTick()
  await paging.value?.reload(animate)
}

// 切换排序
const handleSortChange = async (sort: string) => {
  // 用户触发排序，视为进入“搜索模式”（即使关键词为空）
  isSearchMode.value = true
  if (sort === 'price') {
    if (currentSort.value === 'price-asc') {
      currentSort.value = 'price-desc'
    } else {
      currentSort.value = 'price-asc'
    }
  } else {
    currentSort.value = sort
  }
  // 排序变化时重新加载数据
  await reloadList()
}

// 搜索状态
const query = ref('')
// 是否进入“搜索模式”（用户点击确认/筛选/排序等）
const isSearchMode = ref(false)
const hotSearches = ref<string[]>([])
const searchHistory = ref<string[]>([])

// 后端聚合筛选项（随搜索结果动态变化）
const availableFilters = ref<SearchFilterVO>({})
const filterCategories = computed(() => availableFilters.value.categories ?? [])
const filterBrands = computed(() => availableFilters.value.brands ?? [])
const filterAttrs = computed(() => (availableFilters.value.attrs ?? []).filter(attr => attr.values?.length))

// label 缓存：避免“needAggregation=false/聚合不包含已选项”时出现 “品牌#1” 之类的兜底文案
const labelCache = ref({
  categories: {} as Record<string, string>,
  brands: {} as Record<string, string>,
  attrs: {} as Record<string, string>
})

const mergeFiltersIntoLabelCache = (filters?: SearchFilterVO) => {
  if (!filters) return

  for (const item of filters.categories ?? []) {
    if (item?.categoryId != null && item?.categoryName) labelCache.value.categories[String(item.categoryId)] = item.categoryName
  }
  for (const item of filters.brands ?? []) {
    if (item?.brandId != null && item?.brandName) labelCache.value.brands[String(item.brandId)] = item.brandName
  }
  for (const item of filters.attrs ?? []) {
    if (item?.attrId != null && item?.attrName) labelCache.value.attrs[String(item.attrId)] = item.attrName
  }
}

const isFiltersLoading = ref(false)
const lastAggregatedKey = ref('')
let filtersRequestSeq = 0

const buildAggregatedKey = () => {
  const keyword = query.value.trim()

  const brandIds = [...(activeFilters.value.brandIds ?? [])].sort((a, b) => a - b)
  const attrValues = normalizeAttrValues(activeFilters.value.attrValues)

  const stableAttrValues: Record<string, string[]> = {}
  if (attrValues) {
    for (const attrId of Object.keys(attrValues).sort()) {
      stableAttrValues[attrId] = [...(attrValues[attrId] ?? [])].slice().sort()
    }
  }

  return JSON.stringify({
    keyword: keyword || '',
    categoryId: activeFilters.value.categoryId ?? null,
    brandIds,
    minPrice: toNumberOrUndefined(activeFilters.value.price?.min) ?? null,
    maxPrice: toNumberOrUndefined(activeFilters.value.price?.max) ?? null,
    attrValues: Object.keys(stableAttrValues).length ? stableAttrValues : null
  })
}

// 按需拉取聚合筛选项（filters）
const ensureAggregatedFilters = async () => {
  const nextKey = buildAggregatedKey()
  if (nextKey === lastAggregatedKey.value && Object.keys(availableFilters.value).length) return

  const requestId = ++filtersRequestSeq
  isFiltersLoading.value = true
  availableFilters.value = {}

  try {
    const keyword = query.value.trim()
    const searchParams: SearchRequest = {
      keyword: keyword || undefined,
      pageNum: 1,
      pageSize: 1,
      categoryId: activeFilters.value.categoryId,
      brandIds: activeFilters.value.brandIds?.length ? activeFilters.value.brandIds : undefined,
      minPrice: toNumberOrUndefined(activeFilters.value.price?.min),
      maxPrice: toNumberOrUndefined(activeFilters.value.price?.max),
      attrValues: normalizeAttrValues(activeFilters.value.attrValues),
      sortType: resolveSortType(currentSort.value),
      needAggregation: true
    }

    const result = await searchProducts(searchParams)
    if (requestId !== filtersRequestSeq) return

    availableFilters.value = result.data.filters ?? {}
    mergeFiltersIntoLabelCache(availableFilters.value)
    lastAggregatedKey.value = nextKey
  } catch (error) {
    if (requestId !== filtersRequestSeq) return
    console.error('[Search] 加载筛选项失败:', error)
    toast('筛选项加载失败')
  } finally {
    if (requestId !== filtersRequestSeq) return
    isFiltersLoading.value = false
  }
}

// 激活的筛选条件
const activeFilters = ref<ActiveFilters>({})

// 商品数据(从 API 获取)
const allProducts = ref<SearchProductVO[]>([])
const totalProducts = ref(0)

// 是否有激活的筛选器
const hasActiveFilters = computed(() => {
  const { categoryId, brandIds, price, attrValues } = activeFilters.value
  const hasPrice = price?.min !== undefined || price?.max !== undefined
  const hasBrands = (brandIds?.length ?? 0) > 0
  const hasAttrs = !!attrValues && Object.values(attrValues).some(values => values.length > 0)
  return !!categoryId || hasBrands || hasPrice || hasAttrs
})

const toNumberOrUndefined = (value: unknown): number | undefined => {
  if (value === '' || value === null || value === undefined) return undefined
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  const converted = Number(value)
  return Number.isFinite(converted) ? converted : undefined
}

const normalizeAttrValues = (attrValues?: Record<string, string[]>) => {
  if (!attrValues) return undefined
  const normalized: Record<string, string[]> = {}
  for (const [key, values] of Object.entries(attrValues)) {
    const uniq = Array.from(new Set((values ?? []).filter(Boolean)))
    if (uniq.length) normalized[key] = uniq
  }
  return Object.keys(normalized).length ? normalized : undefined
}

const resolveSortType = (sort: string): SearchRequest['sortType'] => {
  if (sort === 'sales') return 1
  if (sort === 'price-asc') return 2
  if (sort === 'price-desc') return 3
  return 0
}

const getSortLabel = (sort: string) => {
  if (sort === 'sales') return '销量'
  if (sort === 'price-asc') return '价格↑'
  if (sort === 'price-desc') return '价格↓'
  return '综合'
}

const getCategoryLabel = (categoryId: number) => {
  return (
    labelCache.value.categories[String(categoryId)] ||
    filterCategories.value.find(item => item.categoryId === categoryId)?.categoryName ||
    String(categoryId)
  )
}

const getBrandLabel = (brandId: number) => {
  return (
    labelCache.value.brands[String(brandId)] ||
    filterBrands.value.find(item => item.brandId === brandId)?.brandName ||
    String(brandId)
  )
}

const getAttrLabel = (attrId: string) => {
  return (
    labelCache.value.attrs[String(attrId)] ||
    (availableFilters.value.attrs ?? []).find(item => String(item.attrId) === attrId)?.attrName ||
    String(attrId)
  )
}

const removeActiveCategory = async () => {
  if (!activeFilters.value.categoryId) return
  activeFilters.value = { ...activeFilters.value, categoryId: undefined }
  await reloadList()
}

const removeActiveBrand = async (brandId: number) => {
  const next = (activeFilters.value.brandIds ?? []).filter(id => id !== brandId)
  activeFilters.value = { ...activeFilters.value, brandIds: next.length ? next : undefined }
  await reloadList()
}

const removeActivePrice = async () => {
  if (!activeFilters.value.price) return
  activeFilters.value = { ...activeFilters.value, price: undefined }
  await reloadList()
}

const removeActiveAttrValue = async (attrId: string, value: string) => {
  const current = activeFilters.value.attrValues || {}
  const set = new Set(current[attrId] || [])
  set.delete(value)

  const next: Record<string, string[]> = { ...current }
  const nextValues = Array.from(set)
  if (nextValues.length) {
    next[attrId] = nextValues
  } else {
    delete next[attrId]
  }

  activeFilters.value = {
    ...activeFilters.value,
    attrValues: Object.keys(next).length ? next : undefined
  }
  await reloadList()
}

const removeActiveSort = async () => {
  if (currentSort.value === 'general') return
  currentSort.value = 'general'
  await reloadList()
}

const resetSearchOptions = async () => {
  activeFilters.value = {}
  currentSort.value = 'general'
  await reloadList()
}

const clearFilters = async () => {
  activeFilters.value = {}
  currentSort.value = 'general'
  await reloadList()
}

type SelectedGroupItem = {
  key: string
  label: string
  onRemove: () => void
}

type SelectedGroup = {
  key: string
  title: string
  items: SelectedGroupItem[]
}

const expandedGroupKey = ref<string | null>(null)

const toggleSelectedGroup = (key: string) => {
  expandedGroupKey.value = expandedGroupKey.value === key ? null : key
}

const selectedGroups = computed<SelectedGroup[]>(() => {
  const groups: SelectedGroup[] = []

  const categoryId = activeFilters.value.categoryId
  if (categoryId) {
    groups.push({
      key: 'category',
      title: '品类',
      items: [
        {
          key: String(categoryId),
          label: getCategoryLabel(categoryId),
          onRemove: () => { void removeActiveCategory() }
        }
      ]
    })
  }

  const brandIds = activeFilters.value.brandIds ?? []
  if (brandIds.length) {
    groups.push({
      key: 'brand',
      title: '品牌',
      items: brandIds.map(id => ({
        key: String(id),
        label: getBrandLabel(id),
        onRemove: () => { void removeActiveBrand(id) }
      }))
    })
  }

  const price = activeFilters.value.price
  if (price && (price.min !== undefined || price.max !== undefined)) {
    const min = price.min ?? 0
    const maxLabel = price.max !== undefined ? price.max : '∞'
    groups.push({
      key: 'price',
      title: '价格',
      items: [
        {
          key: 'price',
          label: `￥${min}-￥${maxLabel}`,
          onRemove: () => { void removeActivePrice() }
        }
      ]
    })
  }

  const attrValues = activeFilters.value.attrValues ?? {}
  const attrIds = Object.keys(attrValues).filter(id => (attrValues[id] ?? []).length > 0)
  if (attrIds.length) {
    const order = (availableFilters.value.attrs ?? []).map(item => String(item.attrId))
    attrIds.sort((a, b) => {
      const ia = order.indexOf(a)
      const ib = order.indexOf(b)
      const na = ia === -1 ? Number.MAX_SAFE_INTEGER : ia
      const nb = ib === -1 ? Number.MAX_SAFE_INTEGER : ib
      return na - nb
    })

    for (const attrId of attrIds) {
      const values = attrValues[attrId] ?? []
      groups.push({
        key: `attr:${attrId}`,
        title: getAttrLabel(attrId),
        items: values.map(v => ({
          key: `${attrId}:${v}`,
          label: v,
          onRemove: () => { void removeActiveAttrValue(attrId, v) }
        }))
      })
    }
  }

  return groups
})

const expandedGroup = computed(() => {
  if (!expandedGroupKey.value) return null
  return selectedGroups.value.find(g => g.key === expandedGroupKey.value) ?? null
})

// 当筛选变化导致分组消失时，自动收起展开面板（一次仅展开一个分组）
watch(
  () => selectedGroups.value.map(g => g.key),
  (keys) => {
    if (!expandedGroupKey.value) return
    if (!keys.includes(expandedGroupKey.value)) expandedGroupKey.value = null
  }
)

// 分页查询（z-paging 驱动）
const queryList = async (pageNo: number, pageSize: number) => {
  const currentSessionId = searchSessionId

  try {
    const keyword = query.value.trim()
    // 默认态：未进入“搜索模式”且无关键词/筛选，展示首页推荐（仅首屏）
    if (!isSearchMode.value && !keyword && !hasActiveFilters.value) {
      if (pageNo !== 1) {
        await paging.value?.complete([])
        return
      }

      // 方案2：复用父组件传入的首页推荐数据，避免搜索页再请求 /home/index
      const recommendList = (props.homeRecommendProducts ?? []).slice(0, DEFAULT_RECOMMEND_LIMIT)
      const list = recommendList.map(convertHomeRecommendToSearchProduct)

      totalProducts.value = list.length
      availableFilters.value = {}
      await paging.value?.complete(list)
      return
    }

    // 搜索态：走 /app/product/search
    const searchParams: SearchRequest = {
      keyword: keyword || undefined,
      pageNum: pageNo,
      pageSize,
      categoryId: activeFilters.value.categoryId,
      brandIds: activeFilters.value.brandIds?.length ? activeFilters.value.brandIds : undefined,
      minPrice: toNumberOrUndefined(activeFilters.value.price?.min),
      maxPrice: toNumberOrUndefined(activeFilters.value.price?.max),
      attrValues: normalizeAttrValues(activeFilters.value.attrValues),
      sortType: resolveSortType(currentSort.value),
      // 仅展示列表：聚合筛选项由“打开筛选面板”按需触发（降低后端压力）
      needAggregation: false
    }

    const result = await searchProducts(searchParams)
    if (currentSessionId !== searchSessionId) return

    const list = (result.data.products?.list ?? []) as SearchProductVO[]
    const total = Number(result.data.products?.total ?? 0)

    totalProducts.value = total

    await paging.value?.completeByTotal(list, total)
  } catch (error) {
    if (currentSessionId !== searchSessionId) return

    console.error('[Search] 搜索失败:', error)
    toast('加载失败，请重试')
    await paging.value?.completeByError('加载失败')
  }
}

// 后端已完成过滤，这里仅做展示列表
const filteredProducts = computed(() => allProducts.value)

// 暂存的筛选状态（抽屉中使用）
const draftFilters = ref<ActiveFilters>({})

const initDraftFiltersFromActive = () => {
  // 以当前激活筛选为基础初始化暂存状态（避免“未点查看结果就污染 activeFilters”）
  draftFilters.value = JSON.parse(JSON.stringify(activeFilters.value))
  // 确保 price 对象存在，避免 v-model 绑定错误
  if (!draftFilters.value.price) {
    draftFilters.value.price = { min: undefined, max: undefined }
  }
}

const openFilterSheet = () => {
  initDraftFiltersFromActive()
  isFilterOpen.value = true
  // 仅在打开筛选面板时按需拉取聚合筛选项（基于已应用 activeFilters）
  void ensureAggregatedFilters()
}

const closeFilterSheet = () => {
  isFilterOpen.value = false
}

const toggleFilterSheet = () => {
  if (isFilterOpen.value) {
    closeFilterSheet()
    return
  }
  openFilterSheet()
}

const MAX_BRAND_SELECTION = 10

// 应用筛选
const applyFilters = async () => {
  isSearchMode.value = true
  const nextFilters: ActiveFilters = JSON.parse(JSON.stringify(draftFilters.value))

  // 清理无效的 price（避免把空字符串/NaN 传给后端）
  if (nextFilters.price) {
    nextFilters.price = {
      min: toNumberOrUndefined(nextFilters.price.min),
      max: toNumberOrUndefined(nextFilters.price.max)
    }
    if (nextFilters.price.min === undefined && nextFilters.price.max === undefined) {
      nextFilters.price = undefined
    }
  }

  // 品牌最多选择 10 个（与后端约束对齐）
  if (nextFilters.brandIds?.length) {
    nextFilters.brandIds = nextFilters.brandIds.slice(0, MAX_BRAND_SELECTION)
  } else {
    nextFilters.brandIds = undefined
  }

  // 清理空的 attrValues
  nextFilters.attrValues = normalizeAttrValues(nextFilters.attrValues)

  activeFilters.value = nextFilters
  isFilterOpen.value = false
  await reloadList()
}

// 重置暂存筛选
const resetDraftFilters = () => {
  draftFilters.value = {
    categoryId: undefined,
    brandIds: [],
    attrValues: undefined,
    price: { min: undefined, max: undefined }
  }
}

// 切换暂存的品类筛选
const toggleDraftCategoryFilter = (categoryId: number) => {
  draftFilters.value.categoryId =
    draftFilters.value.categoryId === categoryId ? undefined : categoryId
}

// 切换暂存的品牌筛选
const toggleDraftBrandFilter = (brandId: number) => {
  const current = draftFilters.value.brandIds || []
  if (current.includes(brandId)) {
    draftFilters.value.brandIds = current.filter(id => id !== brandId)
    return
  }
  if (current.length >= MAX_BRAND_SELECTION) {
    toast(`最多选择${MAX_BRAND_SELECTION}个品牌`)
    return
  }
  draftFilters.value.brandIds = [...current, brandId]
}

const getAttrGroupKey = (attrId: number) => `attr-${attrId}`

// 切换暂存的属性筛选（attrId -> values[]）
const toggleDraftAttrValue = (attrId: number, value: string) => {
  const key = String(attrId)
  const current = draftFilters.value.attrValues || {}
  const set = new Set(current[key] || [])

  if (set.has(value)) {
    set.delete(value)
  } else {
    set.add(value)
  }

  const next: Record<string, string[]> = { ...current }
  const nextValues = Array.from(set)
  if (nextValues.length) {
    next[key] = nextValues
  } else {
    delete next[key]
  }

  draftFilters.value.attrValues = Object.keys(next).length ? next : undefined
}

// 展开/收起状态管理
const expandedGroups = ref<Record<string, boolean>>({})

// 切换展开状态
const toggleGroupExpansion = (group: string) => {
  expandedGroups.value[group] = !expandedGroups.value[group]
}

// 获取可见项
const getVisibleItems = <T>(items: T[], group: string, limit: number = 8) => {
  if (!items) return []
  if (items.length <= limit) return items
  if (expandedGroups.value[group]) return items
  return items.slice(0, limit)
}

// 切换视图模式（单列 / 双列）
const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'list' ? 'grid' : 'list'
}

// 高亮商品名称
const highlightName = (name: string) => {
  if (!query.value) return [{ text: name, isMatch: false }]

  const lowerName = name.toLowerCase()
  const lowerQuery = query.value.toLowerCase()
  const idx = lowerName.indexOf(lowerQuery)

  if (idx === -1) return [{ text: name, isMatch: false }]

  return [
    { text: name.slice(0, idx), isMatch: false },
    { text: name.slice(idx, idx + query.value.length), isMatch: true },
    { text: name.slice(idx + query.value.length), isMatch: false }
  ].filter(p => p.text)
}

// 添加到搜索历史
const addToHistory = (term: string) => {
  if (!term.trim()) return
  const filtered = searchHistory.value.filter(h => h !== term)
  searchHistory.value = [term, ...filtered].slice(0, 8)
  // 持久化到本地存储
  try {
    uni.setStorageSync('search_history', searchHistory.value)
  } catch (e) {
    console.warn('保存搜索历史失败', e)
  }
}

// 清空搜索历史
const clearHistory = () => {
  searchHistory.value = []
  try {
    uni.removeStorageSync('search_history')
  } catch (e) {
    console.warn('清除搜索历史失败', e)
  }
}

// 搜索确认
const handleSearch = async () => {
  const keyword = query.value.trim()
  if (keyword) addToHistory(keyword)
  // 允许“空关键词确认”：进入搜索模式，展示全部商品并拉取聚合筛选项
  isSearchMode.value = true
  await reloadList(true)
}

const applySearchTerm = async (term: string) => {
  query.value = term
  await handleSearch()
}

const clearKeyword = async () => {
  if (!query.value) return
  query.value = ''
  // 清空关键词后回到默认态（需要重新点确认才进入“空关键词搜索”）
  if (!hasActiveFilters.value) isSearchMode.value = false
  await reloadList()
}

const retryLoad = async () => {
  await reloadList(true)
}

// 商品详情
const showDetail = ref(false)
const detailProduct = ref<ProductDetail>({
  id: 0, name: '', price: 0, images: [], description: '',
  categoryName: '', specs: [], sizes: [], params: {},
  detailSections: [], rating: 4.9, reviewCount: 0
})
const detailRecommendProducts = ref<RecommendProduct[]>(mockRecommendProducts)

const selectProduct = async (product: SearchProductVO) => {
  const keyword = query.value.trim()
  if (keyword) addToHistory(keyword)

  if (!product?.spuId) return
  showDetail.value = true
  detailProduct.value = createProductDetailPreview({
    spuId: product.spuId,
    name: product.name,
    minPrice: product.minPrice,
    pic: product.pic,
    subTitle: product.subTitle,
    categoryName: product.categoryName,
    brandName: product.brandName
  })
  try {
    const res = await getProductDetail(product.spuId)
    if (res.data) {
      const { convertToProductDetail } = await import('@/api/product.mapper')
      detailProduct.value = convertToProductDetail(res.data)
    }
  } catch {
    toast('加载失败')
  }
}

const handleAddToCart = (payload: { product: ProductDetail; spec: string; size: string; qty: number }) => {
  cart.addFromProductDetail(payload)
  toastSuccess('已加入购物车')
}

// 关闭搜索
const handleClose = () => {
  // 关闭时重置手势状态，避免残留 transform
  isEdgeTracking.value = false
  isEdgeSwiping.value = false
  dragOffsetX.value = 0
  isAnimating.value = false
  setTimeout(() => {
    emit('close')
  }, 300)
}

// 加载搜索历史
const loadHistory = () => {
  try {
    const saved = uni.getStorageSync('search_history')
    if (saved && Array.isArray(saved)) {
      searchHistory.value = saved
    }
  } catch (e) {
    console.warn('加载搜索历史失败', e)
  }
}

// 加载热门搜索
const loadHotSearches = async () => {
  try {
    const result = await getHotSearches()
    hotSearches.value = result.data
  } catch (error) {
    console.error('加载热门搜索失败:', error)
  }
}

// 监听 visible 变化
watch(() => props.visible, async (val) => {
  if (val) {
    loadHistory()
    loadHotSearches()
    query.value = ''
    isSearchMode.value = false
    isFilterOpen.value = false
    activeFilters.value = {}
    availableFilters.value = {}
    labelCache.value = { categories: {}, brands: {}, attrs: {} }
    expandedGroupKey.value = null
    lastAggregatedKey.value = ''
    filtersRequestSeq += 1
    isFiltersLoading.value = false
    totalProducts.value = 0
    currentSort.value = 'general'
    startNewSearchSession()
    await nextTick()
    await paging.value?.reload()
    requestAnimationFrame(() => {
      isAnimating.value = true
    })
  }
})
</script>

<style lang="scss" scoped>
.search-view {
  @include app-overlay-right();

  &.is-gesture-tracking {
    @include app-swipe-scroll-lock;
  }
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

// 搜索头部
.search-header {
  display: flex;
  align-items: center;
  gap: 24rpx;
  /* 避免在某些端上 calc(env + rpx) 解析失败导致 padding 丢失，拆成可控的分项写法 */
  padding-left: 32rpx;
  padding-right: 32rpx;
  padding-bottom: 24rpx;
  padding-top: calc(var(--app-safe-top) + var(--app-top-gap));
  background: $app-surface;
  border-bottom: 1rpx solid var(--app-field-bg);
}

.search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
  background: var(--app-field-bg);
  border-radius: var(--app-radius-pill);
  padding: 0 24rpx;
  height: 72rpx;
}

.search-input {
  flex: 1;
  min-width: 0;
}



// 内容滚动区
.content-scroll {
  flex: 1;
  // 移除统一padding，由具体区块自行控制
  padding: 0;
  // uni-app scroll-view 需要明确高度才能滚动
  // 使用 height: 0 配合 flex: 1 让 flex 布局控制实际高度
  height: 0;
  overflow: hidden;
}

// 区块
.section {
  margin-bottom: 48rpx;
  padding: 0 32rpx;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 24rpx;
}

.section-title {
  flex: 1;
  font-size: 26rpx;
  font-weight: 700;
  color: #1a1a1a;
}


// 筛选按钮文字（与图标保持一致的“紧凑工具栏”字号）
.filter-pill-label {
  font-size: 24rpx;
  color: inherit;
}

// 标签列表
// 搜索结果
.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
  padding: 32rpx 32rpx 0;
}

.result-count {
  font-size: 24rpx;
  color: $app-text-muted;
}

.result-list {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  padding: 0 32rpx 32rpx;
}

.result-item {
  display: flex;
  gap: 24rpx;
  padding-bottom: 32rpx;
  border-bottom: 1rpx solid var(--app-field-bg);

  &:last-child {
    border-bottom: none;
  }
}

.item-image-wrapper {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  border-radius: var(--app-radius-sm);
  overflow: hidden;
  background: var(--app-field-bg);
  flex-shrink: 0;
}

.product-image {
  width: 100%;
  height: 100%;
}

.item-tag {
  position: absolute;
  top: 12rpx;
  left: 12rpx;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  background: #000;
  color: #fff;
  border-radius: var(--app-radius-xxs);
  
  &.hot {
    background: #000;
  }
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 8rpx 0;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.category-tag {
  font-size: 20rpx;
  color: $app-text-muted;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.product-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #1a1a1a;
  line-height: 1.4;
  margin: 8rpx 0 auto;
  
  // line-clamp
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  .highlight {
    color: #000;
    text-decoration: underline;
    text-decoration-thickness: 4rpx;
    text-underline-offset: 4rpx;
  }
}

.product-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16rpx;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 4rpx;
}

.currency {
  font-size: 24rpx;
  font-weight: 700;
  color: #1a1a1a;
}

.price {
  font-size: 32rpx;
  font-weight: 700;
  @include app-price-text;
}

.original-price {
  font-size: 22rpx;
  color: #ccc;
  text-decoration: line-through;
  margin-left: 8rpx;
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 32rpx;
  color: $app-text-muted;
}

.empty-title {
  font-size: 24rpx;
  margin-top: 24rpx;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.empty-hint {
  font-size: 22rpx;
  margin-top: 12rpx;
  color: #ccc;
}

.empty-action {
  margin-top: 32rpx;
}

// 筛选工具栏
.filter-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 32rpx;
  background: $app-surface;
  border-bottom: 1rpx solid var(--app-field-bg);
  transition: all 0.3s;
}

// 已选条件胶囊条（快速取消/重置）
.selected-chips-bar {
  flex-shrink: 0;
  background: $app-surface;
  border-bottom: 1rpx solid var(--app-field-bg);
}

.selected-chips-scroll {
  white-space: nowrap;
}

.selected-chips {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 16rpx;
  padding: 16rpx 32rpx;
}

.selected-group-chevron {
  transition: transform 0.15s ease;
  opacity: 0.8;
}

.selected-group-panel {
  padding: 12rpx 32rpx 16rpx;
  background: $app-surface;
  border-top: 0;
}

.selected-group-dropdown {
  padding: 0;
  background: transparent;
  border-radius: 0;
  box-shadow: none;
}

.selected-group-dropdown-inner {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16rpx;
}

.sort-options {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 32rpx;
}

.sort-item {
  display: flex;
  align-items: center;
  white-space: nowrap;
  line-height: 1;
  font-size: 26rpx;
  color: $app-text-muted;
  transition: all 0.2s;
  
  &.active {
    color: #000;
    font-weight: 600;
  }
}

.price-sort {
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.price-arrows {
  display: flex;
  flex-direction: column;
  gap: 2rpx;
  
  .arrow {
    opacity: 0.3;
    &.active {
      opacity: 1;
      color: #000;
    }
  }
}

.toolbar-actions {
  display: flex;
  gap: 16rpx;
}



.drawer-title {
  font-size: 32rpx;
  font-weight: 700;
}


.filter-group {
  margin-bottom: 48rpx;
}

.filters-loading {
  padding: 8rpx 0 32rpx;
}

.filters-loading-text {
  font-size: 24rpx;
  color: $theme-gray-500;
}

.group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.group-title {
  font-size: 26rpx;
  font-weight: 700;
  display: block;
}



.price-inputs {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.price-input {
  flex: 1;
  height: 80rpx;
  background: $theme-surface-100;
  border-radius: var(--app-radius-sm);
  padding: 0 24rpx;
}

.price-separator {
  color: $app-text-muted;
}

.price-presets, .chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.drawer-footer {
  display: flex;
  gap: 24rpx;
}

// 双列网格视图
.result-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  padding: 0 32rpx 32rpx;
  gap: 20rpx 0;
}

.grid-item {
  // 固定两列，每列略小于50%留出间距
  width: 48%;
  background: $app-surface;
  border-radius: var(--app-radius-sm);
  overflow: hidden;
}

.grid-image-wrapper {
  position: relative;
  width: 100%;
  // 使用 padding-bottom 实现正方形，兼容性更好
  padding-bottom: 100%;
  background: var(--app-field-bg);
  overflow: hidden;
}

.grid-like {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
}

.grid-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.grid-badge {
  position: absolute;
  top: 12rpx;
  left: 12rpx;
  font-size: 18rpx;
  padding: 4rpx 12rpx;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  border-radius: var(--app-radius-xxs);
  backdrop-filter: blur(4px);
}

.grid-info {
  padding: 16rpx 12rpx 20rpx;
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.grid-name {
  font-size: 26rpx;
  font-weight: 600;
  color: #1a1a1a;
  line-height: 1.3;
  // 限制两行显示
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.grid-category {
  font-size: 20rpx;
  color: $app-text-muted;
}

.grid-price {
  font-size: 28rpx;
  font-weight: 700;
  color: #1a1a1a;
  @include app-price-text;
  margin-top: 4rpx;
}

// 颜色筛选网格
.grid-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.grid-add {
  flex-shrink: 0;
}

.color-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
  padding: 20rpx 32rpx;
}

.color-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  
  .color-circle {
    width: 48rpx;
    height: 48rpx;
    border-radius: 50%;
    border: 1rpx solid #e5e5e5;
    position: relative;
    box-shadow: var(--app-shadow-xs);
  }
  
  .color-label {
    font-size: 20rpx;
    color: #666;
  }
  
  &.active {
    .color-circle {
      border-color: #000;
      transform: scale(1.1);
      box-shadow: 0 0 0 2rpx #fff, 0 0 0 4rpx #000;
    }
    
    .color-label {
      color: #000;
      font-weight: 700;
    }
  }
}

// 骨架屏样式
.skeleton-item {
  pointer-events: none;
  
  .skeleton-image {
    width: 100%;
    padding-bottom: 100%;
    background: #f0f0f0;
    position: relative;
    overflow: hidden;
    
    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
      transform: translateX(-100%);
      animation: shimmer 1.5s infinite;
    }
  }
  
  .skeleton-text {
    height: 24rpx;
    background: #f0f0f0;
    border-radius: var(--app-radius-xxs);
    margin-bottom: 12rpx;
    position: relative;
    overflow: hidden;
    
    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
      transform: translateX(-100%);
      animation: shimmer 1.5s infinite;
    }
  }
  
  .w-80 { width: 80%; }
  .w-60 { width: 60%; }
  .w-40 { width: 40%; }
  .mt-2 { margin-top: 16rpx; }
}

@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}
</style>
