<template>
  <view class="container">
    <!-- Header -->
    <NomadHeader
      v-if="activeTab !== 'Category'"
      :title="pageTitle"
      :cartCount="cartTotalItems"
      :showSearch="activeTab !== 'Cart' && activeTab !== 'Account'"
      :isScrolled="isScrolled"
      :darkMode="false"
      :solid="true"
      @cartClick="handleSwitchTab('Cart')"
      @searchClick="showSearch = true"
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
          @searchClick="showSearch = true"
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
    <NomadTabBar 
      :current="activeTab" 
      :cartCount="cartTotalItems"
      @change="handleSwitchTab"
    />

    <!-- 搜索页面 Overlay -->
    <SearchView
      :visible="showSearch"
      @close="showSearch = false"
      @select="handleSearchSelect"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue';
import NomadHeader from '@/components/nomad/NomadHeader.vue';
import NomadTabBar from '@/components/nomad/NomadTabBar.vue';
import HomeView from './components/HomeView.vue';
import CategoryView from '@/pages/category/category.vue';
import SearchView from '@/components/nomad/SearchView.vue';
import type { SearchProductVO } from '@/api/search.types';

// Refs
const homeViewRef = ref<InstanceType<typeof HomeView> | null>(null);

// State
const activeTab = ref('Home');
const isScrolled = ref(false);
const cartItems = ref<any[]>([]); // To be implemented
const showSearch = ref(false);

// Computed
const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    'Home': 'NOMAD.',
    'Category': 'DISCOVER',
    'Cart': 'MY BAG',
    'Account': 'PROFILE'
  };
  return titles[activeTab.value] || 'NOMAD.';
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

