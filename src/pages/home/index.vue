<template>
  <view class="container">
    <!-- Header -->
    <AppHeader
      v-if="activeTab !== 'Category'"
      :title="pageTitle"
      :cartCount="cartTotalItems"
      :showSearch="activeTab !== 'Cart' && activeTab !== 'Account'"
      :isScrolled="isScrolled"
      :darkMode="false"
      :solid="true"
      @cartClick="handleSwitchTab('Cart')"
      @searchClick="openSearch"
    />

    <!-- Main Content Area -->
    <view class="content-area" :style="{ marginTop: activeTab !== 'Category' ? 'calc(44px + 20px)' : '0' }">
      <!-- Tab: Home -->
      <view v-if="activeTab === 'Home'" class="full-height">
         <HomeView 
           @scroll="onScroll" 
           ref="homeViewRef"
         />
      </view>

      <!-- Tab: Category -->
      <view v-if="activeTab === 'Category'" class="full-height">
        <CategoryView 
          :cartCount="cartTotalItems"
          @cartClick="handleSwitchTab('Cart')"
          @searchClick="openSearch"
        />
      </view>

      <!-- Tab: Cart -->
      <view v-if="activeTab === 'Cart'" class="full-height flex items-center justify-center">
        <text class="font-serif text-lg">My Bag</text>
      </view>

      <!-- Tab: Account -->
      <view v-if="activeTab === 'Account'" class="full-height flex items-center justify-center">
        <text class="font-serif text-lg">My Profile</text>
      </view>
    </view>

    <!-- TabBar -->
    <AppTabBar 
      :current="activeTab" 
      :cartCount="cartTotalItems"
      @change="handleSwitchTab"
    />

    <!-- 搜索页面 Overlay -->
    <SearchView
      :visible="showSearch"
      :homeRecommendProducts="homeRecommendProducts"
      @close="showSearch = false"
      @select="handleSearchSelect"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue';
import AppHeader from '@/components/ui/AppHeader.vue';
import AppTabBar from '@/components/ui/AppTabBar.vue';
import HomeView from './components/HomeView.vue';
import CategoryView from '@/pages/category/category.vue';
import SearchView from '@/components/ui/SearchView.vue';
import type { SearchProductVO } from '@/api/search.types';
import type { HomeRecommendVO } from '@/api/home.types';

// Refs
type HomeViewExpose = InstanceType<typeof HomeView> & {
  getHomeRecommendProducts?: () => HomeRecommendVO[]
}
const homeViewRef = ref<HomeViewExpose | null>(null);

// State
const activeTab = ref('Home');
const isScrolled = ref(false);
const cartItems = ref<any[]>([]); // To be implemented
const showSearch = ref(false);
const homeRecommendProducts = ref<HomeRecommendVO[]>([]);

// Computed
const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    'Home': 'MALL-EASE',
    'Category': 'DISCOVER',
    'Cart': 'MY BAG',
    'Account': 'PROFILE'
  };
  return titles[activeTab.value] || 'MALL-EASE';
});

const cartTotalItems = computed(() => {
  return cartItems.value.length; // Simplified for now
});

// Handlers
const handleSwitchTab = (tab: string) => {
  activeTab.value = tab;
  isScrolled.value = false; // Reset scroll state on tab switch
};

const onScroll = (e: any) => {
  isScrolled.value = e.detail.scrollTop > 50;
};

const openSearch = () => {
  // 方案2：优先复用首页已加载的推荐数据，避免 SearchView 再请求 /home/index
  const recommend = homeViewRef.value?.getHomeRecommendProducts?.() ?? []
  homeRecommendProducts.value = recommend
  showSearch.value = true
}

// 搜索结果选择处理
const handleSearchSelect = async (product: SearchProductVO) => {
  // 先关闭搜索层，避免与详情层 z-index 冲突
  showSearch.value = false;

  // 详情 Overlay 目前由 HomeView 承载；确保 HomeView 已渲染
  if (activeTab.value !== 'Home') {
    handleSwitchTab('Home')
    await nextTick()
  }

  await homeViewRef.value?.openProductDetail({
    spuId: product.spuId,
    name: product.name,
    minPrice: product.minPrice,
    pic: product.pic,
    subTitle: product.subTitle,
    categoryName: product.categoryName,
    brandName: product.brandName
  })
};
</script>

<style lang="scss" scoped>
.container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  position: relative;
  overflow: hidden;
}

.content-area {
  flex: 1;
  width: 100%;
  height: 100%;
  position: relative;
  /* margin-top moved to inline style for conditional logic */
}

.full-height {
  width: 100%;
  height: 100%;
}

.scroll-view {
  width: 100%;
  height: 100%;
}

.safe-area-top-spacer {
  height: 44px; /* Default Navbar Height */
  height: calc(44px + var(--status-bar-height));
  width: 100%;
}

</style>

