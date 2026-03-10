<template>
  <BasePageScaffold :topOffset="contentMarginTop" :animate-offset="isHeaderCollapsible" bottomOffset="var(--app-tabbar-height)">
    <template #header>
    <AppHeader
      :title="pageTitle"
      :cartCount="cartTotalItems"
      :showSearch="activeTab !== 'Cart' && activeTab !== 'Account'"
      :collapsed="headerCollapsed"
      :isScrolled="isScrolled"
      :darkMode="activeTab === 'Home' && !isScrolled"
      :solid="activeTab !== 'Home'"
      @cartClick="handleSwitchTab('Cart')"
      @searchClick="openSearch"
    />
    </template>

      <!-- Tab: Home -->
      <view v-if="activeTab === 'Home'" class="full-height">
         <HomeView 
           @scroll="handleContentScroll" 
           ref="homeViewRef"
         />
      </view>

      <!-- Tab: Category -->
      <view v-if="activeTab === 'Category'" class="full-height">
        <CategoryView @scroll="handleContentScroll" />
      </view>

      <!-- Tab: Cart -->
      <view v-if="activeTab === 'Cart'" class="full-height">
        <CartView @checkout="openCheckout" />
      </view>

      <!-- Tab: Account -->
      <view v-if="activeTab === 'Account'" class="full-height">
        <AccountView @open-orders="openOrders" @open-address="openAddressManage" />
      </view>

    <template #footer>
    <!-- TabBar -->
    <AppTabBar 
      :current="activeTab" 
      :cartCount="cartTotalItems"
      @change="handleSwitchTab"
    />
    </template>

    <template #overlay>
    <!-- 搜索页面 Overlay -->
    <SearchView
      :visible="showSearch"
      :homeRecommendProducts="homeRecommendProducts"
      @close="showSearch = false"
      @select="handleSearchSelect"
    />
    <!-- 结算页 Overlay（iOS 主屏幕 WebApp 下避免跳转独立页面触发 Safari UI） -->
    <BaseOverlay v-if="showCheckout" :zIndex="UI_Z_INDEX.Sheet" swipeBack @back="showCheckout = false">
      <CheckoutView ref="checkoutViewRef" embed @close="showCheckout = false" @success="handleCheckoutSuccess" @open-address="openAddressSelect" />
    </BaseOverlay>
    <!-- 订单页 Overlay（iOS 主屏幕 WebApp 下避免跳转独立页面触发 Safari UI） -->
    <BaseOverlay v-if="showOrders" :zIndex="UI_Z_INDEX.Sheet" swipeBack @back="handleOrdersGestureBack">
      <OrderListView
        v-if="!activeOrderNo"
        ref="orderListRef"
        embed
        :initialTab="ordersInitialTab"
        @close="closeOrders"
        @open-detail="openOrderDetail"
        @open-payment="openPayment"
      />
      <OrderDetailView
        v-else
        ref="orderDetailRef"
        embed
        :orderNo="activeOrderNo"
        @close="closeOrderDetail"
        @changed="handleOrderChanged"
        @open-payment="openPayment"
      />
    </BaseOverlay>
    <!-- 支付页 Overlay（iOS 主屏幕 WebApp 下避免跳转独立页面触发 Safari UI） -->
    <BaseOverlay v-if="showPayment && paymentOrderNo" :zIndex="UI_Z_INDEX.Sheet" swipeBack @back="closePayment">
      <PaymentView
        embed
        :orderNo="paymentOrderNo"
        @close="closePayment"
        @success="handlePaymentSuccess"
      />
    </BaseOverlay>
    <!-- 地址列表 Overlay -->
    <BaseOverlay v-if="showAddressList" :zIndex="UI_Z_INDEX.Sheet + 1" swipeBack @back="handleAddressListBack">
      <AddressListView
        ref="addressListRef"
        embed
        :mode="addressListMode"
        @close="closeAddressList"
        @select="handleAddressSelected"
        @open-edit="openAddressEdit"
      />
    </BaseOverlay>
    <!-- 地址编辑 Overlay -->
    <BaseOverlay v-if="showAddressEdit" :zIndex="UI_Z_INDEX.Sheet + 2" swipeBack @back="closeAddressEdit">
      <AddressEditView
        embed
        :addressId="addressEditId"
        @close="closeAddressEdit"
        @saved="handleAddressSaved"
      />
    </BaseOverlay>
    <!-- 登录/注册 Overlay（iOS 主屏幕 WebApp 下避免跳转到独立登录页触发 Safari UI） -->
    <BaseOverlay v-if="authOverlay.visible.value" :zIndex="UI_Z_INDEX.AuthOverlay">
      <LoginPage
        v-if="authOverlay.mode.value === 'login'"
        embed
        :redirect="authOverlay.redirect.value"
        @close="authOverlay.close"
        @toRegister="authOverlay.openRegister(authOverlay.redirect.value)"
        @success="handleAuthSuccess"
      />
      <RegisterPage
        v-else
        embed
        :redirect="authOverlay.redirect.value"
        @toLogin="authOverlay.openLogin(authOverlay.redirect.value)"
        @success="handleAuthSuccess"
      />
    </BaseOverlay>
    </template>
  </BasePageScaffold>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import AppHeader from '@/components/ui/AppHeader.vue';
import AppTabBar from '@/components/ui/AppTabBar.vue';
import BasePageScaffold from '@/components/base/BasePageScaffold.vue'
import HomeView from './components/HomeView.vue';
import CartView from './components/CartView.vue';
import AccountView from './components/AccountView.vue';
import CategoryView from '@/pages/category/category.vue';
import SearchView from '@/components/ui/SearchView.vue';
import LoginPage from '@/pages/login/index.vue'
import RegisterPage from '@/pages/register/index.vue'
import BaseOverlay from '@/components/base/BaseOverlay.vue'
import CheckoutView from '@/pages/order/components/CheckoutView.vue'
import OrderListView from '@/pages/order/components/OrderListView.vue'
import OrderDetailView from '@/pages/order/components/OrderDetailView.vue'
import PaymentView from '@/pages/order/components/PaymentView.vue'
import AddressListView from '@/pages/address/components/AddressListView.vue'
import AddressEditView from '@/pages/address/components/AddressEditView.vue'
import { isOrderTabKey, type OrderTabKey } from '@/api/order.mapper'
import { PAYMENT_SUCCESS_POLICY } from '@/pages/order/payment.config'
import { UI_Z_INDEX } from '@/utils/ui'
import { useCartStore } from '@/stores/cart';
import { useUserStore } from '@/stores/user';
import { useAuthOverlayStore } from '@/stores/authOverlay'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth';
import type { SearchProductVO } from '@/api/search.types';
import type { HomeRecommendVO } from '@/api/home.types';
import type { AddressModel } from '@/api/address.mapper'

// Refs
type HomeViewExpose = InstanceType<typeof HomeView> & {
  getHomeRecommendProducts?: () => HomeRecommendVO[]
}
const homeViewRef = ref<HomeViewExpose | null>(null);

// State
const activeTab = ref('Home');
const isScrolled = ref(false);
const headerCollapsed = ref(false);
const cart = useCartStore();
const user = useUserStore();
const authOverlay = useAuthOverlayStore()
const showSearch = ref(false);
const showCheckout = ref(false)
type CheckoutViewExpose = InstanceType<typeof CheckoutView> & {
  setAddress?: (addr: AddressModel) => void
}
const checkoutViewRef = ref<CheckoutViewExpose | null>(null)
const showOrders = ref(false)
const showPayment = ref(false)
const homeRecommendProducts = ref<HomeRecommendVO[]>([]);

type OrderListExpose = InstanceType<typeof OrderListView> & {
  reload?: () => void
}
type OrderDetailExpose = InstanceType<typeof OrderDetailView> & {
  reload?: () => void
}
const orderListRef = ref<OrderListExpose | null>(null)
const orderDetailRef = ref<OrderDetailExpose | null>(null)
const ordersInitialTab = ref<OrderTabKey>('all')
const activeOrderNo = ref<string>('')
const paymentOrderNo = ref('')

// 地址 Overlay 状态
const showAddressList = ref(false)
const showAddressEdit = ref(false)
const addressEditId = ref(0)
const addressListMode = ref<'manage' | 'select'>('manage')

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

const cartTotalItems = cart.totalItems;

// 仅在“可浏览列表”的 Tab 启用 Headroom（下滑收起、上滑露出）；避免在静态页误触发
const isHeaderCollapsible = computed(() => activeTab.value === 'Home' || activeTab.value === 'Category')

const contentMarginTop = computed(() => {
  // 折叠态只保留状态栏高度（safe-top），展开态使用完整 Header 高度
  return headerCollapsed.value && isHeaderCollapsible.value ? 'var(--app-safe-top)' : 'var(--app-header-height)'
})

// Handlers
const handleSwitchTab = (tab: string) => {
  if (tab === 'Account' && !user.isLoggedIn.value) {
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account' })
    if (!checkLogin({ redirectUrl })) return
  }
  activeTab.value = tab;
  isScrolled.value = false; // Reset scroll state on tab switch
  headerCollapsed.value = false;
  lastScrollTop = 0;
};

onLoad((query) => {
  const tab = String((query as any)?.tab ?? '').trim()
  const overlay = String((query as any)?.overlay ?? '').trim()
  const orderTab = String((query as any)?.orderTab ?? '').trim()
  const orderNo = String((query as any)?.orderNo ?? '').trim()

  const allowed = new Set(['Home', 'Category', 'Cart', 'Account'])
  if (tab && allowed.has(tab)) {
    if (tab === 'Account' && !user.isLoggedIn.value) {
      const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account' })
      if (!checkLogin({ redirectUrl, silent: true })) return
    }
    activeTab.value = tab
  }

  if (overlay === 'checkout') {
    handleSwitchTab('Cart')
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Cart', overlay: 'checkout' })
    if (!checkLogin({ redirectUrl, silent: true })) return
    showCheckout.value = true
  }

  if (overlay === 'orders') {
    handleSwitchTab('Account')
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderTab, orderNo })
    if (!checkLogin({ redirectUrl, silent: true })) return

    ordersInitialTab.value = isOrderTabKey(orderTab) ? orderTab : 'all'
    activeOrderNo.value = orderNo || ''
    showOrders.value = true
  }

  if (overlay === 'payment') {
    handleSwitchTab('Account')
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo })
    if (!checkLogin({ redirectUrl, silent: true })) return

    if (!orderNo) return
    paymentOrderNo.value = orderNo
    showPayment.value = true
  }

  if (overlay === 'address-list') {
    handleSwitchTab('Account')
    const addrMode = String((query as any)?.mode ?? '').trim()
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-list', mode: addrMode })
    if (!checkLogin({ redirectUrl, silent: true })) return

    addressListMode.value = addrMode === 'select' ? 'select' : 'manage'
    showAddressList.value = true
  }

  if (overlay === 'address-edit') {
    handleSwitchTab('Account')
    const addrId = Number((query as any)?.id ?? 0)
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-edit', id: addrId || '' })
    if (!checkLogin({ redirectUrl, silent: true })) return

    addressEditId.value = addrId
    showAddressEdit.value = true
  }
})

// Headroom（折叠顶栏）滚动判定
const COLLAPSE_MIN_SCROLL_TOP = 64
const DELTA_THRESHOLD = 10
let lastScrollTop = 0
let rafPending = false
let latestScrollTop = 0

const scheduleFrame = (cb: () => void) => {
  // 多端兜底：部分小程序环境可能没有 requestAnimationFrame
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(cb)
  else setTimeout(cb, 16)
}

const applyScrollState = (scrollTop: number) => {
  isScrolled.value = scrollTop > 50

  if (!isHeaderCollapsible.value) {
    headerCollapsed.value = false
    lastScrollTop = scrollTop
    return
  }

  if (scrollTop <= 0) {
    headerCollapsed.value = false
    lastScrollTop = 0
    return
  }

  const delta = scrollTop - lastScrollTop

  if (delta > DELTA_THRESHOLD && scrollTop > COLLAPSE_MIN_SCROLL_TOP) {
    headerCollapsed.value = true
  } else if (delta < -DELTA_THRESHOLD) {
    headerCollapsed.value = false
  }

  lastScrollTop = scrollTop
}

const handleContentScroll = (e: any) => {
  const scrollTop = Number(e?.detail?.scrollTop ?? 0)
  latestScrollTop = scrollTop

  // rAF 节流：滚动事件可能非常频繁，避免触发过多响应式更新
  if (rafPending) return
  rafPending = true
  scheduleFrame(() => {
    rafPending = false
    applyScrollState(latestScrollTop)
  })
};

const openSearch = () => {
  // 方案2：优先复用首页已加载的推荐数据，避免 SearchView 再请求 /home/index
  const recommend = homeViewRef.value?.getHomeRecommendProducts?.() ?? []
  homeRecommendProducts.value = recommend
  showSearch.value = true
}

const openCheckout = () => {
  showCheckout.value = true
}

const handleCheckoutSuccess = (orderNo: string) => {
  showCheckout.value = false
  handleSwitchTab('Account')
  openPayment(orderNo)
}

const openOrders = (tabKey?: OrderTabKey) => {
  const normalizedTab: OrderTabKey = tabKey || 'all'
  const isStandalone = isIOSStandaloneWebApp()
  const redirectUrl = isStandalone
    ? buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderTab: normalizedTab })
    : buildUrl('/pages/order/list', { orderTab: normalizedTab })
  if (!checkLogin({ redirectUrl })) return

  if (!isStandalone) {
    uni.navigateTo({ url: buildUrl('/pages/order/list', { orderTab: normalizedTab }) })
    return
  }

  handleSwitchTab('Account')
  ordersInitialTab.value = normalizedTab
  activeOrderNo.value = ''
  showOrders.value = true
}

const closeOrders = () => {
  showOrders.value = false
  activeOrderNo.value = ''
}

const openOrderDetail = (orderNo: string) => {
  activeOrderNo.value = String(orderNo || '').trim()
}

const closeOrderDetail = () => {
  activeOrderNo.value = ''
}

const handleOrdersGestureBack = () => {
  if (activeOrderNo.value) {
    closeOrderDetail()
    return
  }
  closeOrders()
}

const handleOrderChanged = () => {
  orderListRef.value?.reload?.()
}

const openPayment = (orderNo: string) => {
  const no = String(orderNo || '').trim()
  if (!no) return

  paymentOrderNo.value = no
  showPayment.value = true
}

const closePayment = () => {
  showPayment.value = false
  paymentOrderNo.value = ''
}

const handlePaymentSuccess = (orderNo: string) => {
  const no = String(orderNo || '').trim()
  closePayment()
  handleSwitchTab('Account')
  showOrders.value = true

  if (PAYMENT_SUCCESS_POLICY.overlayTarget === 'list') {
    activeOrderNo.value = ''
    ordersInitialTab.value = PAYMENT_SUCCESS_POLICY.overlayListTab
  } else {
    activeOrderNo.value = no
  }

  orderListRef.value?.reload?.()
  if (PAYMENT_SUCCESS_POLICY.overlayTarget === 'detail') {
    orderDetailRef.value?.reload?.()
  }
}

// 地址 Overlay 处理
type AddressListExpose = InstanceType<typeof AddressListView> & {
  reload?: () => void
}
const addressListRef = ref<AddressListExpose | null>(null)

const openAddressSelect = () => {
  addressListMode.value = 'select'
  showAddressList.value = true
}

const openAddressManage = () => {
  const isStandalone = isIOSStandaloneWebApp()
  const redirectUrl = isStandalone
    ? buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-list', mode: 'manage' })
    : buildUrl('/pages/address/list', { mode: 'manage' })
  if (!checkLogin({ redirectUrl })) return

  if (!isStandalone) {
    uni.navigateTo({ url: buildUrl('/pages/address/list', { mode: 'manage' }) })
    return
  }

  addressListMode.value = 'manage'
  showAddressList.value = true
}

const closeAddressList = () => {
  showAddressList.value = false
}

const handleAddressListBack = () => {
  closeAddressList()
}

const handleAddressSelected = (addr: AddressModel) => {
  checkoutViewRef.value?.setAddress?.(addr)
  closeAddressList()
}

const openAddressEdit = (id?: number) => {
  addressEditId.value = id || 0
  showAddressEdit.value = true
}

const closeAddressEdit = () => {
  showAddressEdit.value = false
  addressEditId.value = 0
}

const handleAddressSaved = () => {
  closeAddressEdit()
  addressListRef.value?.reload?.()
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

const normalizeAuthSuccessTarget = (raw: string) => {
  let target = String(raw || '').trim()
  if (!target) target = '/pages/home/index'

  if (/^https?:\/\//i.test(target)) {
    return '/pages/home/index'
  }

  if (!target.startsWith('/')) target = `/${target}`
  if (target.startsWith('/pages/login/index')) return '/pages/home/index'
  return target
}

const handleAuthSuccess = (target: string) => {
  authOverlay.close()
  const normalized = normalizeAuthSuccessTarget(target)
  uni.reLaunch({
    url: normalized,
    fail: () => {
      uni.reLaunch({ url: '/pages/home/index' })
    }
  })
}
</script>

<style lang="scss" scoped>
.full-height {
  width: 100%;
  height: 100%;
}
</style>

