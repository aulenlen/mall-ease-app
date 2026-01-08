<template>
  <view class="container">
    <!-- Header -->
    <NomadHeader
      :title="pageTitle"
      :cartCount="cartTotalItems"
      :showSearch="activeTab !== 'Cart' && activeTab !== 'Account'"
      :isScrolled="isScrolled"
      :darkMode="activeTab === 'Home' && !isScrolled"
      @cartClick="handleSwitchTab('Cart')"
    />

    <!-- Main Content Area -->
    <view class="content-area">
      <!-- Tab: Home -->
      <view v-if="activeTab === 'Home'" class="full-height">
         <HomeView @scroll="onScroll" />
      </view>

      <!-- Tab: Category -->
      <view v-if="activeTab === 'Category'" class="full-height flex items-center justify-center">
        <text class="font-serif text-lg">Categories Coming Soon</text>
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
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import NomadHeader from '@/components/nomad/NomadHeader.vue';
import NomadTabBar from '@/components/nomad/NomadTabBar.vue';
import HomeView from './components/HomeView.vue';

// State
const activeTab = ref('Home');
const isScrolled = ref(false);
const cartItems = ref<any[]>([]); // To be implemented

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
