<template>
  <z-paging 
    ref="paging" 
    v-model="dataList" 
    @query="queryList"
    @scroll="onScroll"
    :default-page-size="10"
    :auto-show-back-to-top="true"
    back-to-top-bottom="100rpx"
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
        <view class="toggle-btn" @click="toggleViewMode">
           <NomadIcon :name="viewMode === 'grid' ? 'layout-grid' : 'list'" :size="20" :strokeWidth="1.5" />
        </view>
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
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import HomeBanner from '@/components/nomad/HomeBanner.vue';
import KingKongGrid from '@/components/nomad/KingKongGrid.vue';
import FlashSaleSection from '@/components/nomad/FlashSaleSection.vue';
import EditorialCard from '@/components/nomad/EditorialCard.vue';
import ProductItem from '@/components/nomad/ProductItem.vue';
import NomadIcon from '@/components/nomad/NomadIcon.vue';
import { getHomeData } from '@/api/home';
import type { HomeRecommendVO, HomePageVO } from '@/api/home.types';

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

const onProductClick = (item: HomeRecommendVO) => {
    console.log('Product Click:', item);
    uni.showToast({ title: '商品详情暂未开放', icon: 'none' });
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
    background-color: #fff;
}

.collection-title {
    font-family: $nomad-font-serif;
    font-size: 22px;
    font-style: italic;
    font-weight: 500;
    color: $nomad-black;
}

.toggle-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.product-grid {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    padding: 0 20px 80px 20px;
    gap: 16px;
    
    > .product-item {
        width: calc(50% - 8px);
    }
    
    &.single-column > .product-item {
        width: 100%;
    }
}
</style>
