<template>
  <view
    v-if="visible"
    class="search-view"
    :class="{ 'is-visible': isAnimating }"
  >
    <!-- 搜索头部 -->
    <view class="search-header">
      <view class="search-bar">
        <NomadIcon name="search" :size="16" color="#999" />
        <input
          class="search-input"
          v-model="query"
          placeholder="搜索商品、品类或规格..."
          :focus="visible"
          confirm-type="search"
          @confirm="handleSearch"
        />
        <view v-if="query" class="clear-btn" @click="query = ''">
          <NomadIcon name="x" :size="12" color="#fff" />
        </view>
      </view>
      <text class="cancel-btn" @click="handleClose">取消</text>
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
            <NomadIcon name="chevron-down" :size="10" class="arrow up" :class="{ active: currentSort === 'price-asc' }" style="transform: rotate(180deg);" />
            <NomadIcon name="chevron-down" :size="10" class="arrow down" :class="{ active: currentSort === 'price-desc' }" />
          </view>
        </view>
      </view>

      <!-- 右侧操作 -->
      <view class="toolbar-actions">
        <!-- 视图切换 -->
        <view class="action-btn" @click="toggleViewMode">
          <NomadIcon :name="viewMode === 'list' ? 'layout-grid' : 'list'" :size="18" color="#333" />
        </view>
        <!-- 筛选按钮 -->
        <view class="action-btn filter-btn" @click="toggleFilterDrawer" :class="{ active: isFilterOpen || hasActiveFilters }">
          <text>筛选</text>
          <NomadIcon name="filter" :size="14" :color="isFilterOpen || hasActiveFilters ? '#fff' : '#333'" />
        </view>
      </view>
    </view>

    <!-- 筛选抽屉 -->
    <view class="filter-drawer-mask" :class="{ show: isFilterOpen }" @click="toggleFilterDrawer" />
    <view class="filter-drawer" :class="{ show: isFilterOpen }">
      <view class="drawer-header">
        <text class="drawer-title">高级筛选</text>
        <view class="close-btn" @click="toggleFilterDrawer">
          <NomadIcon name="x" :size="20" color="#333" />
        </view>
      </view>
      
      <scroll-view scroll-y class="drawer-content">
        <!-- 价格区间 -->
        <view class="filter-group">
          <text class="group-title">价格范围 (元)</text>
          <view class="price-inputs" v-if="draftFilters.price">
            <input 
              type="number" 
              placeholder="最低价" 
              class="price-input" 
              v-model.number="draftFilters.price.min" 
            />
            <view class="price-separator">-</view>
            <input 
              type="number" 
              placeholder="最高价" 
              class="price-input" 
              v-model.number="draftFilters.price.max" 
            />
          </view>
          <view class="price-presets">
             <view 
                v-for="range in filterPriceRanges" 
                :key="range.label"
                class="chip"
                :class="{ active: draftFilters.price?.label === range.label }"
                @click="toggleDraftPriceFilter(range)"
             >{{ range.label }}</view>
          </view>
        </view>

        <!-- 品类 -->
        <view class="filter-group">
          <text class="group-title">品类</text>
          <view class="chip-grid">
            <view
              v-for="cat in filterCategories"
              :key="cat"
              class="chip"
              :class="{ active: draftFilters.category?.includes(cat) }"
              @click="toggleDraftCategoryFilter(cat)"
            >
              {{ cat }}
            </view>
          </view>
        </view>

        <!-- 品牌 -->
        <view class="filter-group" v-if="filterBrands && filterBrands.length">
          <text class="group-title">品牌</text>
          <view class="chip-grid">
            <view
              v-for="brand in filterBrands"
              :key="brand"
              class="chip"
              :class="{ active: draftFilters.brands?.includes(brand) }"
              @click="toggleDraftBrandFilter(brand)"
            >
              {{ brand }}
            </view>
          </view>
        </view>
      </scroll-view>

      <view class="drawer-footer">
        <view class="btn reset-btn" @click="resetDraftFilters">重置</view>
        <view class="btn apply-btn" @click="applyFilters">查看结果</view>
      </view>
    </view>

    <!-- 内容区域 -->
    <scroll-view scroll-y class="content-scroll">
      <!-- 默认状态：历史 + 热门 -->
      <template v-if="!query && !hasActiveFilters">
        <!-- 搜索历史 -->
        <view v-if="searchHistory.length" class="section">
          <view class="section-header">
            <text class="section-title">最近搜索</text>
            <view class="section-action" @click="clearHistory">
              <NomadIcon name="trash-2" :size="14" color="#999" />
            </view>
          </view>
          <view class="tag-list">
            <view
              v-for="item in searchHistory"
              :key="item"
              class="tag"
              @click="query = item"
            >
              {{ item }}
            </view>
          </view>
        </view>

        <!-- 热门搜索 -->
        <view class="section">
          <view class="section-header">
            <NomadIcon name="flame" :size="14" color="#a8a29e" />
            <text class="section-title">热门推荐</text>
          </view>
          <view class="tag-list">
            <view
              v-for="(item, idx) in hotSearches"
              :key="item"
              class="tag"
              :class="{ hot: idx < 3 }"
              @click="query = item"
            >
              {{ item }}
            </view>
          </view>
        </view>
      </template>

      <!-- 搜索结果 (始终显示，当无搜索词时显示全部作为推荐) -->
      <view class="result-container">
        <view class="result-header" v-if="query || hasActiveFilters">
          <text class="result-count">找到 {{ filteredProducts.length }} 件商品</text>
        </view>
        <view class="result-header" v-else>
           <text class="result-count" style="font-weight: 700; color: #333; font-size: 28rpx;">猜你喜欢</text>
        </view>

        <!-- 单列列表视图 -->
        <view v-if="filteredProducts.length && viewMode === 'list'" class="result-list">
          <view
            v-for="product in filteredProducts"
            :key="product.spuId"
            class="result-item"
            @click="selectProduct(product)"
          >
            <view class="item-image-wrapper">
              <image class="product-image" :src="product.pic" mode="aspectFill" />
              <view v-if="product.spuId % 3 === 0" class="item-tag hot">热销</view>
            </view>
            <view class="product-info">
              <view class="info-header">
                <text class="category-tag">{{ product.categoryName }}</text>
                <view class="action-icon" @click.stop="">
                  <NomadIcon name="heart" :size="14" color="#999" />
                </view>
              </view>
              <text class="product-name">
                <template v-for="(part, idx) in highlightName(product.name)" :key="idx">
                  <text :class="{ highlight: part.isMatch }">{{ part.text }}</text>
                </template>
              </text>
              <view class="product-bottom">
                 <view class="price-row">
                    <text class="currency">¥</text>
                    <text class="price">{{ product.minPrice }}</text>
                    <text class="original-price" v-if="product.minPrice < 500">¥{{ (product.minPrice * 1.2).toFixed(0) }}</text>
                 </view>
                 <view class="cart-btn" @click.stop="">
                    <NomadIcon name="shopping-bag" :size="14" color="#fff" />
                 </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 双列网格视图 -->
        <view v-if="filteredProducts.length && viewMode === 'grid'" class="result-grid">
          <view
            v-for="product in filteredProducts"
            :key="product.spuId"
            class="grid-item"
            @click="selectProduct(product)"
          >
            <view class="grid-image-wrapper">
              <image class="grid-image" :src="product.pic" mode="aspectFill" />
              <!-- 左上角标签 Mock -->
              <view v-if="product.spuId % 3 === 0" class="tag-badge hot">热销</view>
              <view v-if="product._matchType === 'spec'" class="tag-badge match">规格匹配</view>
              
              <!-- 右上角收藏 -->
              <view class="like-btn" @click.stop="">
                <NomadIcon name="heart" :size="14" color="#333" />
              </view>
            </view>
            <view class="grid-info">
              <view class="brand-row">
                 <text class="brand-name">NOMAD</text>
                 <text class="grid-category">{{ product.categoryName }}</text>
              </view>
              <text class="grid-name">{{ product.name }}</text>
              <view class="grid-bottom">
                 <text class="grid-price">¥{{ product.minPrice }}</text>
                 <view class="add-btn" @click.stop="">
                   <NomadIcon name="plus" :size="14" color="#fff" />
                 </view>
              </view>
            </view>
          </view>
        </view>

        <!-- 无结果 -->
        <view v-if="!filteredProducts.length" class="empty-state">
          <NomadIcon name="search" :size="32" color="#d1d5db" />
          <text class="empty-title">未找到相关商品</text>
          <text class="empty-hint">试试调整筛选条件或换个关键词</text>
          <text class="clear-all-btn" @click="clearAll">清空筛选</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import NomadIcon from './NomadIcon.vue'
import { mockSearchProducts, mockHotSearches, mockFilterOptions } from '@/api/search.mock'
import type { SearchProductVO, ActiveFilters } from '@/api/search.types'

const props = defineProps<{
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select', product: SearchProductVO): void
}>()

// 动画状态
const isAnimating = ref(false)
const isFilterOpen = ref(false)

// 视图模式: 'grid' 双列 | 'list' 单列
const viewMode = ref<'list' | 'grid'>('grid')

// 排序状态
const currentSort = ref('general') // general, price-asc, price-desc, sales
const sortOptions = [
  { label: '综合', value: 'general' },
  { label: '销量', value: 'sales' },
  { label: '价格', value: 'price' } // 点击切换升降序
]

// 切换排序
const handleSortChange = (sort: string) => {
  if (sort === 'price') {
    if (currentSort.value === 'price-asc') {
      currentSort.value = 'price-desc'
    } else {
      currentSort.value = 'price-asc'
    }
  } else {
    currentSort.value = sort
  }
}



// 搜索状态
const query = ref('')
const hotSearches = ref<string[]>(mockHotSearches)
const searchHistory = ref<string[]>([])

// 筛选器配置
const filterCategories = mockFilterOptions.categories
const filterBrands = mockFilterOptions.brands
const filterPriceRanges = mockFilterOptions.priceRanges

// 激活的筛选条件
const activeFilters = ref<ActiveFilters>({})

// 所有商品数据
const allProducts = ref<SearchProductVO[]>(mockSearchProducts)

// 是否有激活的筛选器
const hasActiveFilters = computed(() => {
  return (activeFilters.value.category?.length ?? 0) > 0 || !!activeFilters.value.price || (activeFilters.value.brands?.length ?? 0) > 0
})

// 过滤后的商品列表
const filteredProducts = computed(() => {
  let result = [...allProducts.value]
  const lowerQuery = query.value.toLowerCase().trim()

  // 1. 关键词搜索
  if (lowerQuery) {
    result = result.map(p => {
      const matchName = p.name.toLowerCase().includes(lowerQuery)
      const matchCategory = p.categoryName.toLowerCase().includes(lowerQuery)
      const matchSubTitle = p.subTitle?.toLowerCase().includes(lowerQuery) ?? false
      const matchSpecs = p.specValues?.some(s => s.toLowerCase().includes(lowerQuery)) ?? false
      const matchParams = p.params
        ? Object.values(p.params).some(v => v.toLowerCase().includes(lowerQuery))
        : false

      // 标记匹配类型
      let _matchType: 'spec' | 'param' | undefined
      if (matchSpecs) _matchType = 'spec'
      else if (matchParams) _matchType = 'param'

      const isMatch = matchName || matchCategory || matchSubTitle || matchSpecs || matchParams

      return { ...p, _matchType, _isMatch: isMatch }
    }).filter(p => p._isMatch)
  }

  // 2. 品类筛选
  if (activeFilters.value.category?.length) {
    result = result.filter(p =>
      activeFilters.value.category!.includes(p.categoryName)
    )
  }

  // 3. 价格区间筛选
  if (activeFilters.value.price) {
    const { min, max } = activeFilters.value.price
    result = result.filter(p => p.minPrice >= min && p.minPrice <= max)
  }

  // 4. 品牌筛选
  if (activeFilters.value.brands?.length) {
    result = result.filter(p => 
      // 如果商品没有 brandName，默认不匹配，或者可以根据需求调整
      // 这里假设 mock 数据如果没有 brandName 默认归为 Nomad
      activeFilters.value.brands!.includes(p.brandName || 'NOMAD')
    )
  }

  return result
})

// 暂存的筛选状态（抽屉中使用）
const draftFilters = ref<ActiveFilters>({})

// 切换筛选抽屉
const toggleFilterDrawer = () => {
  if (!isFilterOpen.value) {
    //以此为基础初始化暂存状态
    draftFilters.value = JSON.parse(JSON.stringify(activeFilters.value))
    // 确保 price 对象存在，避免绑定错误
    if (!draftFilters.value.price) {
      draftFilters.value.price = { label: '', min: undefined as any, max: undefined as any }
      // 注意：min/max 类型允许为空以便输入
    }
  }
  isFilterOpen.value = !isFilterOpen.value
}

// 应用筛选
const applyFilters = () => {
  activeFilters.value = JSON.parse(JSON.stringify(draftFilters.value))
  // 清理无效的 price
  if (activeFilters.value.price && !activeFilters.value.price.min && !activeFilters.value.price.max && !activeFilters.value.price.label) {
    activeFilters.value.price = undefined
  }
  isFilterOpen.value = false
}

// 重置暂存筛选
const resetDraftFilters = () => {
  draftFilters.value = {
    category: [],
    brands: [],
    price: { label: '', min: undefined as any, max: undefined as any }
  }
}

// 切换暂存的品类筛选
const toggleDraftCategoryFilter = (cat: string) => {
  const current = draftFilters.value.category || []
  if (current.includes(cat)) {
    draftFilters.value.category = current.filter(c => c !== cat)
  } else {
    draftFilters.value.category = [...current, cat]
  }
}

// 切换暂存的价格筛选
const toggleDraftPriceFilter = (range: { label: string; min: number; max: number }) => {
  if (draftFilters.value.price?.label === range.label) {
    // 清除选中
    draftFilters.value.price = { label: '', min: undefined as any, max: undefined as any }
  } else {
    draftFilters.value.price = { ...range }
  }
}

// 切换暂存的品牌筛选
const toggleDraftBrandFilter = (brand: string) => {
  const current = draftFilters.value.brands || []
  if (current.includes(brand)) {
    draftFilters.value.brands = current.filter(b => b !== brand)
  } else {
    draftFilters.value.brands = [...current, brand]
  }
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

// 清空所有筛选
const clearAll = () => {
  query.value = ''
  activeFilters.value = {}
}

// 搜索确认
const handleSearch = () => {
  if (query.value.trim()) {
    addToHistory(query.value.trim())
  }
}

// 选择商品
const selectProduct = (product: SearchProductVO) => {
  if (query.value) {
    addToHistory(query.value)
  }
  emit('select', product)
}

// 关闭搜索
const handleClose = () => {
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

// 监听 visible 变化
watch(() => props.visible, (val) => {
  if (val) {
    loadHistory()
    query.value = ''
    activeFilters.value = {}
    nextTick(() => {
      isAnimating.value = true
    })
  }
})
</script>

<style lang="scss" scoped>
.search-view {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  background: #fff;
  display: flex;
  flex-direction: column;
  transform: translateX(100%);
  transition: transform 0.3s ease-out;

  &.is-visible {
    transform: translateX(0);
  }
}

// 搜索头部
.search-header {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: calc(env(safe-area-inset-top) + 24rpx) 32rpx 24rpx;
  background: #fff;
  border-bottom: 1rpx solid #f5f5f5;
}

.search-bar {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16rpx;
  background: #f5f5f5;
  border-radius: 40rpx;
  padding: 0 24rpx;
  height: 72rpx;
}

.search-input {
  flex: 1;
  font-size: 28rpx;
  color: #1a1a1a;
}

.clear-btn {
  width: 32rpx;
  height: 32rpx;
  background: #999;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cancel-btn {
  font-size: 28rpx;
  font-weight: 700;
  color: #1a1a1a;
}

// 筛选标签
.filter-scroll {
  flex-shrink: 0;
  border-bottom: 1rpx solid #f5f5f5;
  background: #fff;
}

.filter-chips {
  display: flex;
  gap: 16rpx;
  padding: 20rpx 32rpx;
  white-space: nowrap;
}

.chip {
  flex-shrink: 0;
  padding: 12rpx 24rpx;
  font-size: 22rpx;
  border-radius: 32rpx;
  border: 1rpx solid #e5e5e5;
  color: #666;
  background: #fff;
  transition: all 0.2s;

  &.active {
    background: #000;
    color: #fff;
    border-color: #000;
    font-weight: 700;
  }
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

.section-action {
  padding: 8rpx;
}

// 标签列表
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.tag {
  padding: 12rpx 24rpx;
  font-size: 24rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  color: #666;
  transition: all 0.2s;

  &:active {
    background: #000;
    color: #fff;
  }

  &.hot {
    background: #f5f0eb;
    color: #1a1a1a;
    font-weight: 700;
  }
}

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
  color: #999;
}

.view-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12rpx;
  margin: -12rpx;
  border-radius: 8rpx;
  transition: background 0.2s;

  &:active {
    background: #f5f5f5;
  }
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
  border-bottom: 1rpx solid #f5f5f5;

  &:last-child {
    border-bottom: none;
  }
}

.item-image-wrapper {
  position: relative;
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
  overflow: hidden;
  background: #f5f5f5;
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
  border-radius: 4rpx;
  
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
  color: #999;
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
  font-family: Georgia, serif;
}

.original-price {
  font-size: 22rpx;
  color: #ccc;
  text-decoration: line-through;
  margin-left: 8rpx;
}

.cart-btn {
  width: 56rpx;
  height: 56rpx;
  background: #000;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:active {
    transform: scale(0.95);
  }
}

// 空状态
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 32rpx;
  color: #999;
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

.clear-all-btn {
  margin-top: 32rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: #000;
  border-bottom: 2rpx solid #000;
  padding-bottom: 4rpx;
}

// 筛选工具栏
.filter-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 32rpx;
  background: #fff;
  border-bottom: 1rpx solid #f5f5f5;
  transition: all 0.3s;
}

.sort-options {
  display: flex;
  gap: 32rpx;
}

.sort-item {
  font-size: 26rpx;
  color: #999;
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

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64rpx;
  height: 64rpx;
  border-radius: 8rpx;
  background: #f9f9f9;
  
  &.filter-btn {
    width: auto;
    padding: 0 16rpx;
    gap: 8rpx;
    font-size: 24rpx;
    color: #333;
    
    &.active {
      background: #000;
      color: #fff;
    }
  }
}

// 筛选抽屉
.filter-drawer-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  z-index: 101;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s;
  
  &.show {
    opacity: 1;
    pointer-events: auto;
  }
}

.filter-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 85%;
  background: #fff;
  z-index: 102;
  transform: translateX(100%);
  transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1);
  display: flex;
  flex-direction: column;
  
  &.show {
    transform: translateX(0);
  }
}

.drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.drawer-title {
  font-size: 32rpx;
  font-weight: 700;
}

.close-btn {
  padding: 8rpx;
}

.drawer-content {
  flex: 1;
  padding: 32rpx;
}

.filter-group {
  margin-bottom: 48rpx;
}

.group-title {
  font-size: 26rpx;
  font-weight: 700;
  margin-bottom: 24rpx;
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
  background: #f9f9f9;
  border-radius: 12rpx;
  padding: 0 24rpx;
  font-size: 26rpx;
  text-align: center;
}

.price-separator {
  color: #999;
}

.price-presets, .chip-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.drawer-footer {
  padding: 32rpx;
  border-top: 1rpx solid #f5f5f5;
  display: flex;
  gap: 24rpx;
}

.btn {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 44rpx;
  font-size: 28rpx;
  font-weight: 700;
}

.reset-btn {
  background: #fff;
  border: 1rpx solid #ddd;
  color: #333;
}

.apply-btn {
  background: #000;
  color: #fff;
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
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.98);
  }
}

.grid-image-wrapper {
  position: relative;
  width: 100%;
  // 使用 padding-bottom 实现正方形，兼容性更好
  padding-bottom: 100%;
  background: #f5f5f5;
  overflow: hidden;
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
  border-radius: 4rpx;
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
  color: #999;
}

.grid-price {
  font-size: 28rpx;
  font-weight: 700;
  color: #1a1a1a;
  font-family: Georgia, serif;
  margin-top: 4rpx;
}
</style>
