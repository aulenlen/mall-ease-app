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
           @open-flash="openFlashOverlay"
           @open-flash-product="openFlashProductOverlay"
           @open-editorial="openEditorialOverlay"
           @open-banner="openBannerOverlay"
           @open-category="openCategoryTab"
           ref="homeViewRef"
         />
      </view>

      <!-- Tab: Category -->
      <view v-if="activeTab === 'Category'" class="full-height">
        <CategoryView :initial-category-id="activeCategoryId" @scroll="handleContentScroll" />
      </view>

      <!-- Tab: Cart -->
      <view v-if="activeTab === 'Cart'" class="full-height">
        <CartView @checkout="openCheckout" />
      </view>

      <!-- Tab: Account -->
      <view v-if="activeTab === 'Account'" class="full-height">
        <AccountView ref="accountViewRef" @open-orders="openOrders" @open-address="openAddressManage" @open-sign="openSignIn" />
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
    />
    <FlashProductDetailFlow
      :visible="showHomeFlashProduct"
      :product="activeHomeFlashProduct"
      @close="closeHomeFlashProduct"
      @open-payment="handleFlashOrderSubmitted"
    />
    <BaseOverlay :visible="showFlashSale" :zIndex="UI_Z_INDEX.Sheet" swipeBack @back="closeFlashSale">
      <FlashSaleMainView
        embed
        @close="closeFlashSale"
        @open-payment="handleFlashOrderSubmitted"
      />
    </BaseOverlay>
    <BaseOverlay :visible="showEditorial && !!activeEditorialId" :zIndex="UI_Z_INDEX.Sheet" swipeBack @back="closeEditorial">
      <EditorialDetailView
        v-if="activeEditorialId"
        embed
        :editorial-id="activeEditorialId"
        @close="closeEditorial"
      />
    </BaseOverlay>
    <BaseOverlay :visible="showBannerStory && !!activeBannerId" :zIndex="UI_Z_INDEX.Sheet" swipeBack @back="closeBannerStory">
      <BannerDetailView
        v-if="activeBannerId"
        embed
        :banner-id="activeBannerId"
        @close="closeBannerStory"
      />
    </BaseOverlay>
    <!-- 结算页 Overlay（iOS 主屏幕 WebApp 下避免跳转独立页面触发 Safari UI） -->
    <BaseOverlay :visible="showCheckout" :zIndex="UI_Z_INDEX.Sheet" swipeBack @back="showCheckout = false">
      <CheckoutView ref="checkoutViewRef" embed @close="showCheckout = false" @success="handleCheckoutSuccess" @open-address="openAddressSelect" />
    </BaseOverlay>
    <!-- 订单页 Overlay（iOS 主屏幕 WebApp 下避免跳转独立页面触发 Safari UI） -->
    <BaseOverlay :visible="showOrders" :zIndex="UI_Z_INDEX.Sheet" swipeBack @back="closeOrders">
      <OrderListView
        ref="orderListRef"
        embed
        :initialTab="ordersInitialTab"
        @close="closeOrders"
        @open-detail="openOrderDetail"
        @open-payment="openPayment"
      />
    </BaseOverlay>
    <BaseOverlay :visible="!!activeOrderNo" :zIndex="UI_Z_INDEX.Sheet + 1" swipeBack @back="closeOrderDetail">
      <OrderDetailView
        ref="orderDetailRef"
        embed
        :orderNo="activeOrderNo"
        @close="closeOrderDetail"
        @changed="handleOrderChanged"
        @open-payment="openPayment"
      />
    </BaseOverlay>
    <!-- 支付页 Overlay（iOS 主屏幕 WebApp 下避免跳转独立页面触发 Safari UI） -->
    <BaseOverlay :visible="showPayment && !!paymentOrderNo" :zIndex="UI_Z_INDEX.Sheet + 2" swipeBack @back="closePayment">
      <PaymentView
        embed
        :orderNo="paymentOrderNo"
        @close="closePayment"
        @success="handlePaymentSuccess"
        @cancelled="handlePaymentCancelled"
      />
    </BaseOverlay>
    <!-- 地址列表 Overlay -->
    <BaseOverlay :visible="showAddressList" :zIndex="UI_Z_INDEX.Sheet + 1" swipeBack @back="handleAddressListBack">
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
    <BaseOverlay :visible="showAddressEdit" :zIndex="UI_Z_INDEX.Sheet + 2" swipeBack @back="closeAddressEdit">
      <AddressEditView
        embed
        :addressId="addressEditId"
        @close="closeAddressEdit"
        @saved="handleAddressSaved"
      />
    </BaseOverlay>
    <BaseOverlay :visible="showSignIn" :zIndex="UI_Z_INDEX.Sheet + 1" swipeBack @back="closeSignIn">
      <SignInView embed @close="closeSignIn" @changed="handleSignChanged" />
    </BaseOverlay>
    <!-- 登录/注册 Overlay（iOS 主屏幕 WebApp 下避免跳转到独立登录页触发 Safari UI） -->
    <BaseOverlay :visible="authOverlay.visible.value" :zIndex="UI_Z_INDEX.AuthOverlay">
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
import { ref, computed, onMounted, onUnmounted } from 'vue';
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
import FlashSaleMainView from '@/pages/flash/components/FlashSaleMainView.vue'
import FlashProductDetailFlow from '@/pages/flash/components/FlashProductDetailFlow.vue'
import BannerDetailView from '@/pages/banner/components/BannerDetailView.vue'
import EditorialDetailView from '@/pages/editorial/components/EditorialDetailView.vue'
import CheckoutView from '@/pages/order/components/CheckoutView.vue'
import OrderListView from '@/pages/order/components/OrderListView.vue'
import OrderDetailView from '@/pages/order/components/OrderDetailView.vue'
import PaymentView from '@/pages/order/components/PaymentView.vue'
import AddressListView from '@/pages/address/components/AddressListView.vue'
import AddressEditView from '@/pages/address/components/AddressEditView.vue'
import SignInView from '@/pages/sign/components/SignInView.vue'
import { toFlashProductModelFromHome, type FlashProductModel } from '@/api/flash.mapper'
import { isOrderTabKey, type OrderTabKey } from '@/api/order.mapper'
import { PAYMENT_SUCCESS_POLICY } from '@/pages/order/payment.config'
import { UI_Z_INDEX } from '@/utils/ui'
import { useCartStore } from '@/stores/cart';
import { useUserStore } from '@/stores/user';
import { useAuthOverlayStore } from '@/stores/authOverlay'
import { buildUrl, checkLogin, replaceH5PageUrl } from '@/utils/auth';
import type { HomeBannerModel, HomeFlashProductModel, HomeRecommendModel } from '@/api/home.mapper';
import type { AddressModel } from '@/api/address.mapper'

// Refs
type HomeViewExpose = InstanceType<typeof HomeView> & {
  getHomeRecommendProducts?: () => HomeRecommendModel[]
  openProductDetailBySpuId?: (spuId: number | string) => Promise<void>
}
const homeViewRef = ref<HomeViewExpose | null>(null);
type AccountViewExpose = InstanceType<typeof AccountView> & {
  reloadSignEntry?: () => Promise<void>
}
const accountViewRef = ref<AccountViewExpose | null>(null)

// State
const activeTab = ref('Home');
const isScrolled = ref(false);
const headerCollapsed = ref(false);
const cart = useCartStore();
const user = useUserStore();
const authOverlay = useAuthOverlayStore()
const showSearch = ref(false);
const showFlashSale = ref(false)
const showHomeFlashProduct = ref(false)
const activeHomeFlashProduct = ref<FlashProductModel | null>(null)
const showEditorial = ref(false)
const activeEditorialId = ref('')
const activeCategoryId = ref(0)
const showBannerStory = ref(false)
const activeBannerId = ref('')
const showCheckout = ref(false)
type CheckoutViewExpose = InstanceType<typeof CheckoutView> & {
  setAddress?: (addr: AddressModel) => void
}
const checkoutViewRef = ref<CheckoutViewExpose | null>(null)
const showOrders = ref(false)
const showPayment = ref(false)
const homeRecommendProducts = ref<HomeRecommendModel[]>([]);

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
const showSignIn = ref(false)

// Computed
const pageTitle = computed(() => {
  const titles: Record<string, string> = {
    'Home': '首页',
    'Category': '分类',
    'Cart': '购物车',
    'Account': '我的'
  };
  return titles[activeTab.value] || '首页';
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

const handleExternalTabSwitch = (tab: string) => {
  const normalized = String(tab || '').trim()
  if (!normalized) return
  handleSwitchTab(normalized)
}

onMounted(() => {
  uni.$on('mall-ease:switch-home-tab', handleExternalTabSwitch)
})

onUnmounted(() => {
  uni.$off('mall-ease:switch-home-tab', handleExternalTabSwitch)
})

const consumeHomeOverlayUrl = () => {
  replaceH5PageUrl('/pages/home/index', { tab: activeTab.value })
}

onLoad((query) => {
  const tab = String((query as any)?.tab ?? '').trim()
  const overlay = String((query as any)?.overlay ?? '').trim()
  const orderTab = String((query as any)?.orderTab ?? '').trim()
  const orderNo = String((query as any)?.orderNo ?? '').trim()

  if (overlay === 'checkout') {
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Cart', overlay: 'checkout' })
    if (!checkLogin({ redirectUrl, silent: true })) return
    handleSwitchTab('Cart')
    showCheckout.value = true
    consumeHomeOverlayUrl()
    return
  }

  if (overlay === 'flash') {
    handleSwitchTab('Home')
    showFlashSale.value = true
    consumeHomeOverlayUrl()
    return
  }

  if (overlay === 'editorial') {
    const editorialId = String((query as any)?.editorialId ?? '').trim()
    handleSwitchTab('Home')
    activeEditorialId.value = editorialId
    showEditorial.value = !!editorialId
    consumeHomeOverlayUrl()
    return
  }

  if (overlay === 'banner') {
    const bannerId = String((query as any)?.bannerId ?? '').trim()
    handleSwitchTab('Home')
    activeBannerId.value = bannerId
    showBannerStory.value = !!bannerId
    consumeHomeOverlayUrl()
    return
  }

  if (overlay === 'orders') {
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderTab, orderNo })
    if (!checkLogin({ redirectUrl, silent: true })) return
    handleSwitchTab('Account')
    ordersInitialTab.value = isOrderTabKey(orderTab) ? orderTab : 'all'
    activeOrderNo.value = orderNo || ''
    showOrders.value = true
    consumeHomeOverlayUrl()
    return
  }

  if (overlay === 'payment') {
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo })
    if (!checkLogin({ redirectUrl, silent: true })) return

    handleSwitchTab('Account')
    if (!orderNo) {
      consumeHomeOverlayUrl()
      return
    }
    paymentOrderNo.value = orderNo
    showPayment.value = true
    consumeHomeOverlayUrl()
    return
  }

  if (overlay === 'address-list') {
    const addrMode = String((query as any)?.mode ?? '').trim()
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-list', mode: addrMode })
    if (!checkLogin({ redirectUrl, silent: true })) return

    handleSwitchTab('Account')
    addressListMode.value = addrMode === 'select' ? 'select' : 'manage'
    showAddressList.value = true
    consumeHomeOverlayUrl()
    return
  }

  if (overlay === 'address-edit') {
    const addrId = Number((query as any)?.id ?? 0)
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-edit', id: addrId || '' })
    if (!checkLogin({ redirectUrl, silent: true })) return

    handleSwitchTab('Account')
    addressEditId.value = addrId
    showAddressEdit.value = true
    consumeHomeOverlayUrl()
    return
  }

  if (overlay === 'sign') {
    const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'sign' })
    if (!checkLogin({ redirectUrl, silent: true })) return

    handleSwitchTab('Account')
    showSignIn.value = true
    consumeHomeOverlayUrl()
    return
  }

  const allowed = new Set(['Home', 'Category', 'Cart', 'Account'])
  if (tab && allowed.has(tab)) {
    if (tab === 'Account' && !user.isLoggedIn.value) {
      const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account' })
      if (!checkLogin({ redirectUrl, silent: true })) return
    }
    activeTab.value = tab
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

const openFlashOverlay = () => {
  closeHomeFlashProduct()
  showEditorial.value = false
  activeEditorialId.value = ''
  showBannerStory.value = false
  activeBannerId.value = ''
  showFlashSale.value = true
}

const openFlashProductOverlay = async (payload: { sessionId: number; product: HomeFlashProductModel }) => {
  closeFlashSale()
  showEditorial.value = false
  activeEditorialId.value = ''
  showBannerStory.value = false
  activeBannerId.value = ''
  activeHomeFlashProduct.value = toFlashProductModelFromHome(payload.sessionId, payload.product)
  showHomeFlashProduct.value = true
}

const openEditorialOverlay = (editorialId: string | number) => {
  const normalizedId = String(editorialId || '').trim()
  if (!normalizedId) return

  closeHomeFlashProduct()
  showBannerStory.value = false
  activeBannerId.value = ''
  activeEditorialId.value = normalizedId
  showEditorial.value = true
}

const openCategoryTab = (categoryId: number | string) => {
  const normalizedId = Number(categoryId || 0)
  if (!normalizedId) return

  activeCategoryId.value = normalizedId
  handleSwitchTab('Category')
}

const openBannerOverlay = async (banner: HomeBannerModel) => {
  closeHomeFlashProduct()
  const type = Number(banner?.type ?? 0)
  const targetId = Number(banner?.targetId || 0)
  const url = String(banner?.url || '').trim()

  if (type === 2) {
    await homeViewRef.value?.openProductDetailBySpuId?.(targetId)
    return
  }

  if (type === 3) {
    const normalizedId = String(targetId || '').trim()
    if (!normalizedId) return

    showBannerStory.value = false
    activeBannerId.value = ''
    activeEditorialId.value = normalizedId
    showEditorial.value = true
    return
  }

  if (type === 4 && /^https?:\/\//i.test(url)) {
    if (typeof window !== 'undefined') {
      window.location.href = url
      return
    }
    uni.setClipboardData({ data: url })
    return
  }
}

const closeFlashSale = () => {
  showFlashSale.value = false
}

const closeHomeFlashProduct = () => {
  showHomeFlashProduct.value = false
  activeHomeFlashProduct.value = null
}

const closeEditorial = () => {
  showEditorial.value = false
  activeEditorialId.value = ''
}

const closeBannerStory = () => {
  showBannerStory.value = false
  activeBannerId.value = ''
}

const handleFlashOrderSubmitted = (orderNo: string) => {
  closeFlashSale()
  closeHomeFlashProduct()
  handleSwitchTab('Account')
  openPayment(orderNo)
}

const handleCheckoutSuccess = (orderNo: string) => {
  showCheckout.value = false
  handleSwitchTab('Account')
  openPayment(orderNo)
}

const openOrders = (tabKey?: OrderTabKey) => {
  const normalizedTab: OrderTabKey = tabKey || 'all'
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderTab: normalizedTab })
  if (!checkLogin({ redirectUrl })) return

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

const handlePaymentCancelled = (orderNo: string) => {
  closePayment()
  handleSwitchTab('Account')
  showOrders.value = true
  activeOrderNo.value = ''
  ordersInitialTab.value = 'all'
  orderListRef.value?.reload?.()

  if (String(orderNo || '').trim()) {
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
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-list', mode: 'manage' })
  if (!checkLogin({ redirectUrl })) return

  handleSwitchTab('Account')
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

const openSignIn = () => {
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'sign' })
  if (!checkLogin({ redirectUrl })) return

  handleSwitchTab('Account')
  showSignIn.value = true
}

const closeSignIn = () => {
  showSignIn.value = false
}

const handleSignChanged = () => {
  void user.fetchUserInfo()
  void accountViewRef.value?.reloadSignEntry?.()
}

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

