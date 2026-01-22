<template>
  <z-paging 
    ref="paging" 
    v-model="dataList" 
    @query="queryList"
    @scroll="onScroll"
    :default-page-size="10"
    :auto-show-back-to-top="true"
    :back-to-top-style="{ bottom: 'calc(var(--app-tabbar-height) + 12px)' }"
    class="home-view"
  >
    <!-- Top Content Slot -->
    <template #top>
       <!-- Spacer for transparent header -->
    </template>

    <!-- Custom Refresher (Optional, using default for now) -->
    
    <!-- 1. Banner (Full bleed, Header floats on top) -->
    <HomeBanner :banners="homeData.banners" />

    <!-- 2. KingKong Grid -->
    <KingKongGrid :categories="homeData.navCategories" />

    <!-- 3. Flash Sale -->
    <FlashSaleSection 
      v-if="homeData.flashData"
      :products="homeData.flashData.products || []" 
      :endTime="flashEndTime" 
    />

    <!-- 4. Editorial -->
    <EditorialCard 
      v-if="homeData.editorials && homeData.editorials.length > 0"
      :editorial="homeData.editorials[0]"
    />

    <!-- 5. Collection Header -->
    <view class="collection-header">
        <text class="collection-title">Collection</text>
        <BaseIconButton size="36px" radius="9999px" @click="toggleViewMode">
          <AppIcon :name="viewMode === 'grid' ? 'layout-grid' : 'list'" :size="20" :strokeWidth="1.5" />
        </BaseIconButton>
    </view>

    <!-- 6. Product Grid -->
    <view class="product-grid" :class="{ 'single-column': viewMode === 'list' }">
      <ProductItem 
        v-for="(item, index) in dataList" 
        :key="index" 
        :product="item"
        @click="onProductClick(item)" 
      />
    </view>
  </z-paging>

  <!-- 商品详情 Overlay -->
  <ProductDetailView
    :visible="showProductDetail"
    :product="selectedProductDetail"
    :recommend-products="recommendProducts"
    @close="showProductDetail = false"
    @add-to-cart="handleAddToCart"
  />
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import HomeBanner from '@/components/ui/HomeBanner.vue';
import KingKongGrid from '@/components/ui/KingKongGrid.vue';
import FlashSaleSection from '@/components/ui/FlashSaleSection.vue';
import EditorialCard from '@/components/ui/EditorialCard.vue';
import ProductItem from '@/components/ui/ProductItem.vue';
import AppIcon from '@/components/ui/AppIcon.vue';
import BaseIconButton from '@/components/base/BaseIconButton.vue';
import ProductDetailView from '@/components/ui/ProductDetailView.vue';
import { getHomeData } from '@/api/home';
import { getProductDetail, extractSpecOptions } from '@/api/product.api';
import type { HomeRecommendVO, HomePageVO } from '@/api/home.types';
import type { ProductDetail, RecommendProduct, ProductVO } from '@/api/product.types';
import { mockRecommendProducts } from '@/api/product.mock';
import { toast, toastSuccess } from '@/utils/feedback';
import { getColorHex } from '@/utils/color';

// View Mode State
const viewMode = ref<'grid' | 'list'>('grid');
const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'grid' ? 'list' : 'grid';
};

const emit = defineEmits(['scroll'])

// 首页聚合数据
const homeData = reactive<HomePageVO>({
  banners: [],
  navCategories: [],
  flashData: undefined,
  editorials: [],
  recommendProducts: []
});

// 计算秒杀结束时间戳
const flashEndTime = computed(() => {
  if (homeData.flashData?.endTime) {
    return new Date(homeData.flashData.endTime).getTime();
  }
  return 0;
});

const paging = ref(null);
const dataList = ref<HomeRecommendVO[]>([]);
const isHomeDataLoaded = ref(false);

// 商品详情状态
const showProductDetail = ref(false);
const detailLoading = ref(false);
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
});
const recommendProducts = ref<RecommendProduct[]>(mockRecommendProducts);

// 加载首页数据
const loadHomeData = async () => {
  try {
    const res = await getHomeData();
    if (res.data) {
      homeData.banners = res.data.banners || [];
      homeData.navCategories = res.data.navCategories || [];
      homeData.flashData = res.data.flashData;
      homeData.editorials = res.data.editorials || [];
      // 首屏推荐商品由首页接口返回
      if (res.data.recommendProducts && res.data.recommendProducts.length > 0) {
        dataList.value = res.data.recommendProducts;
      }
    }
    isHomeDataLoaded.value = true;
  } catch (error) {
    console.error('加载首页数据失败:', error);
    isHomeDataLoaded.value = true;
  }
};

const onScroll = (e: any) => {
    emit('scroll', e);
}

// 分页加载推荐商品
const queryList = async (pageNo: number, pageSize: number) => {
  // 等待首页数据加载完成
  if (!isHomeDataLoaded.value) {
    await loadHomeData();
  }
  
  // 首屏直接使用首页接口返回的推荐商品
  if (pageNo === 1) {
    (paging.value as any).complete(dataList.value);
    return;
  }

  // 后续分页 - 暂时返回空（后端暂无分页接口）
  // TODO: 如果后端支持分页，可以调用 getRecommendProducts
  (paging.value as any).complete([]);
};

type ProductPreview = {
  spuId: number
  name?: string
  minPrice?: number
  pic?: string
  subTitle?: string
  categoryName?: string
  brandName?: string
}

/**
 * 打开商品详情（供列表点击/搜索结果复用）
 * - KISS：优先展示列表已有信息，再异步补全真实详情
 * - DRY：Home 推荐列表与搜索结果共用一套打开逻辑
 */
const openProductDetail = async (preview: ProductPreview) => {
  if (!preview?.spuId) return

  try {
    detailLoading.value = true
    showProductDetail.value = true

    // 先显示基本信息（提升首帧体验）
    selectedProductDetail.value = {
      id: preview.spuId,
      name: preview.name || '',
      price: preview.minPrice ?? 0,
      images: preview.pic ? [preview.pic] : [],
      description: preview.subTitle || '加载中...',
      categoryName: preview.categoryName || '精选',
      specs: [],
      sizes: [],
      params: {},
      detailSections: [],
      rating: 4.9,
      reviewCount: 0,
      brandName: preview.brandName,
      subTitle: preview.subTitle,
      minPrice: preview.minPrice
    }

    // 调用真实 API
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

const onProductClick = async (item: HomeRecommendVO) => {
  await openProductDetail({
    spuId: item.spuId,
    name: item.name,
    minPrice: item.minPrice,
    pic: item.pic,
    subTitle: item.subTitle,
    categoryName: '精选',
    brandName: item.brandName
  })
}

// 供父组件通过 ref 调用（例如搜索结果点击进入详情、复用首页推荐数据）
const getHomeRecommendProducts = () => dataList.value
defineExpose({ openProductDetail, getHomeRecommendProducts })

/**
 * 将 API 响应转换为 UI 层的 ProductDetail 结构
 */
function convertToProductDetail(vo: ProductVO): ProductDetail {
  const { spuBasic, spuDetail, brand, category, skuList } = vo;
  
  const specOptions = extractSpecOptions(skuList || []);
  const colorSpec = specOptions.find(s => s.name.includes('颜色') || s.name.includes('材质') || s.name.includes('Color'));
  const sizeSpec = specOptions.find(s => s.name.includes('尺码') || s.name.includes('尺寸') || s.name.includes('规格') || s.name.includes('Size'));
  
  const specs = (colorSpec?.values || ['默认']).map(name => ({
    name,
    colorHex: getColorHex(name)
  }));
  
  const sizes = sizeSpec?.values || ['均码'];
  
  const firstSkuPrice = skuList?.[0]?.price?.price || 0;
  const minPrice = spuDetail?.minPrice ?? firstSkuPrice;
  const maxPrice = spuDetail?.maxPrice ?? firstSkuPrice;
  const totalSale = spuDetail?.totalSale ?? 0;
  const totalStock = spuDetail?.totalStock;
  
  const params: Record<string, string> = {
    '品牌': brand?.name || '自营',
    '单位': spuBasic?.unit || '件',
    '重量': spuBasic?.weight ? `${spuBasic.weight}g` : '-',
    '总销量': totalSale ? `${totalSale}+` : '-'
  };
  
  const detailSections = [
    {
      type: 'header' as const,
      img: spuBasic?.albumPicList?.[1] || spuBasic?.pic || '',
      title: 'DESIGN PHILOSOPHY',
      text: spuDetail?.detailTitle || 'Designed for the modern lifestyle.'
    },
    {
      type: 'feature' as const,
      img: spuBasic?.albumPicList?.[2] || spuBasic?.pic || '',
      title: 'MATERIAL & CRAFTSMANSHIP',
      text: spuDetail?.detailDesc || 'Premium quality materials and meticulous craftsmanship.'
    }
  ];
  
  return {
    id: spuBasic?.id || 0,
    name: spuBasic?.name || '',
    price: minPrice,
    originalPrice: skuList?.[0]?.price?.originalPrice,
    images: spuBasic?.albumPicList?.length ? spuBasic.albumPicList : [spuBasic?.pic || ''],
    description: spuBasic?.description || spuBasic?.subTitle || '精选好物',
    categoryName: category?.name || '精选',
    specs,
    sizes,
    params,
    detailSections,
    rating: 4.9,
    reviewCount: totalSale,
    skuList,
    brandName: brand?.name,
    subTitle: spuBasic?.subTitle,
    minPrice,
    maxPrice,
    totalSale,
    totalStock,
    serviceList: spuDetail?.serviceList
  };
}

/**
 * 处理加入购物车
 */
const handleAddToCart = (payload: { product: ProductDetail; spec: string; size: string; qty: number }) => {
  console.log('[Home] 加入购物车:', payload);
  toastSuccess('已加入购物车');
};

// z-paging 会通过 queryList 自动触发首页数据加载
</script>

<style lang="scss" scoped>
.home-view {
    height: 100%;
    width: 100%;
}

/* Collection Section */
.collection-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24px 20px 16px 20px;
    background-color: $app-surface;
}

.collection-title {
    font-family: $theme-font-serif;
    font-size: 22px;
    font-style: italic;
    font-weight: 500;
    color: $theme-black;
}


.product-grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    /* 底部留少量呼吸空间；TabBar 避让由外层 content-area 统一处理 */
    padding: 0 20px 24px 20px;
    gap: 16px;
    
    > .product-item {
        width: calc(50% - 8px);
    }
    
    &.single-column > .product-item {
        width: 100%;
    }
}
</style>
