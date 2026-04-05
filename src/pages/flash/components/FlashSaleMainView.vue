<template>
  <view class="flash-sale-view">
    <view class="chrome-shell">
      <BaseNavBar title="限时礼遇" :border="false" @back="handleBack" />

      <view class="session-rail">
        <scroll-view scroll-x class="session-scroll" :show-scrollbar="false">
          <view class="session-tabs">
            <BasePressable
              v-for="session in sessions"
              :key="session.id"
              class="session-tab"
              :class="{ 'session-tab--active': session.id === activeSessionId }"
              :pressed-scale="0.98"
              @click="handleSessionClick(session.id)"
            >
              <text class="session-tab__time">{{ formatSessionTime(session.startTime) }}</text>
              <text class="session-tab__status">{{ getSessionStatusText(session) }}</text>
              <view class="session-tab__indicator" />
            </BasePressable>
          </view>
        </scroll-view>
      </view>
    </view>

    <BasePagingView
      ref="paging"
      v-model="products"
      class="content"
      :fixed="false"
      :hide-empty-view="true"
      :default-page-size="10"
      :show-scrollbar="false"
      @query="queryFlashContent"
    >
      <view class="content-inner">
        <view v-if="!sessionsLoading && sessions.length === 0" class="empty-state">
          <AppIcon name="flame" :size="22" color="#9ca3af" />
          <text class="empty-title">暂无已发布秒杀场次</text>
          <text class="empty-subtitle">稍后再来看看新的活动安排</text>
        </view>

        <view v-else-if="productsLoading" class="empty-state">
          <text class="empty-title">商品加载中...</text>
          <text class="empty-subtitle">正在同步当前场次的秒杀商品</text>
        </view>

        <view v-else-if="products.length === 0" class="empty-state">
          <text class="empty-title">当前场次暂无商品</text>
          <text class="empty-subtitle">可以切换到其他场次继续查看</text>
        </view>

        <view v-else class="product-list">
          <view class="product-list__head">
            <text class="product-list__title">秒杀商品</text>
          </view>

          <ProductItem
            v-for="(product, index) in products"
            :key="product.id"
            :product="toFlashListProduct(product)"
            layout="list"
            :originalPrice="product.compareAtPrice"
            :showDivider="index < products.length - 1"
            @click="handleProductClick(product)"
          >
            <template #image-badges>
              <view v-if="product.discountPercent > 0" class="discount-badge">
                <text class="discount-badge__text">-{{ product.discountPercent }}%</text>
              </view>
            </template>

            <template #footer-action>
              <BaseButton
                :disabled="isActionDisabled(product)"
                size="sm"
                :custom-style="getButtonStyle(product)"
                :label-style="getButtonLabelStyle(product)"
                @click.stop="handleFlashPrimaryEntry(product)"
              >
                {{ getActionText(product) }}
              </BaseButton>
            </template>
          </ProductItem>
        </view>
      </view>
    </BasePagingView>

    <ProductDetailView
      :visible="showProductDetail"
      :product="selectedProductDetail"
      :recommend-products="recommendProducts"
      action-mode="buyNow"
      primary-action-text="立即购买"
      :show-quick-actions="false"
      :auto-open-sku-on-visible="detailAutoOpenSku"
      :selector-loader="loadFlashDetailSelector"
      :sku-selected-loader="loadFlashDetailSkuSelected"
      @close="handleDetailClose"
      @primary-action="handleFlashPrimaryAction"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BasePagingView from '@/components/base/BasePagingView.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import ProductItem from '@/components/ui/ProductItem.vue'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import {
  getFlashProductDetail,
  getFlashProductSelector,
  getFlashProductsBySession,
  getFlashProductSkuSelected,
  getFlashSessions
} from '@/api/flash'
import {
  createEmptyFlashSessionsModel,
  pickDefaultFlashSessionId,
  resolveFlashSessionStatus,
  type FlashProductModel,
  type FlashSessionModel
} from '@/api/flash.mapper'
import { mockRecommendProducts } from '@/api/product.mock'
import { createProductDetailPreview } from '@/api/product.mapper'
import type { ProductDetail, ProductDetailCartSelection, RecommendProduct } from '@/api/product.types'
import { useCartStore } from '@/stores/cart'
import { buildUrl, navigateBackOrReLaunch } from '@/utils/auth'
import { toast, toastSuccess } from '@/utils/feedback'

const props = withDefaults(
  defineProps<{
    embed?: boolean
  }>(),
  {
    embed: false
  }
)

const emit = defineEmits<{
  (e: 'close'): void
}>()

const cart = useCartStore()
const paging = ref<any>(null)
const sessionsState = ref(createEmptyFlashSessionsModel())
const activeSessionId = ref(0)
const products = ref<FlashProductModel[]>([])
const sessionsLoading = ref(false)
const productsLoading = ref(false)
const serverTimeOffset = ref(0)
const currentTime = ref(Date.now())
const showProductDetail = ref(false)
const detailSessionId = ref(0)
const detailAutoOpenSku = ref(false)
const recommendProducts = ref<RecommendProduct[]>(mockRecommendProducts)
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

let timerId: ReturnType<typeof setInterval> | null = null
let productsRequestSeed = 0
let autoRefreshTarget = 0

const sessions = computed(() => sessionsState.value.sessions)
const activeSession = computed(() => sessions.value.find((item) => item.id === activeSessionId.value) || null)
const currentSessionStatus = computed(() => {
  if (!activeSession.value) return 2
  return resolveFlashSessionStatus(activeSession.value, currentTime.value)
})

const countdownTarget = computed(() => {
  const session = activeSession.value
  if (!session) return 0
  if (currentSessionStatus.value === 0) return new Date(session.startTime).getTime()
  if (currentSessionStatus.value === 1) return new Date(session.endTime).getTime()
  return 0
})

const updateCurrentTime = () => {
  currentTime.value = Date.now() + serverTimeOffset.value
  maybeAutoRefreshSessions()
}

const maybeAutoRefreshSessions = () => {
  const target = Number(countdownTarget.value || 0)
  if (!target) {
    autoRefreshTarget = 0
    return
  }

  if (target !== autoRefreshTarget && currentTime.value < target) {
    autoRefreshTarget = target
    return
  }

  if (currentTime.value < target) return
  if (sessionsLoading.value || productsLoading.value) return
  if (autoRefreshTarget !== target) return

  autoRefreshTarget = 0
  void loadSessions()
}

const startClock = () => {
  updateCurrentTime()
  timerId = setInterval(updateCurrentTime, 1000)
}

const stopClock = () => {
  if (!timerId) return
  clearInterval(timerId)
  timerId = null
}

const handleBack = () => {
  if (props.embed) return emit('close')
  navigateBackOrReLaunch(buildUrl('/pages/home/index'))
}

const formatSessionTime = (value?: string) => {
  const date = new Date(String(value || ''))
  if (Number.isNaN(date.getTime())) return '--:--'

  const h = String(date.getHours()).padStart(2, '0')
  const m = String(date.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}

const getSessionStatusText = (session?: FlashSessionModel | null) => {
  if (!session) return '已结束'
  const status = resolveFlashSessionStatus(session, currentTime.value)
  if (status === 1) return '抢购中'
  if (status === 0) return '即将开始'
  return '已结束'
}

const toFlashListProduct = (product: FlashProductModel) => ({
  spuId: product.spuId,
  name: product.spuName,
  pic: product.coverPic,
  minPrice: product.flashPrice,
  brandName: '',
  categoryName: ''
})

const getActionText = (product: FlashProductModel) => {
  if (product.flashStock <= 0) return '已抢光'
  if (currentSessionStatus.value === 1) return '马上抢'
  if (currentSessionStatus.value === 0) return '即将开始'
  return '已结束'
}

const isActionDisabled = (product: FlashProductModel) => {
  return currentSessionStatus.value !== 1 || product.flashStock <= 0
}

const getButtonStyle = (product: FlashProductModel) => {
  if (isActionDisabled(product)) {
    return {
      width: '156rpx',
      backgroundColor: '#e5e7eb',
      borderColor: '#e5e7eb'
    }
  }

  return {
    width: '156rpx',
    backgroundColor: '#111827',
    borderColor: '#111827'
  }
}

const getButtonLabelStyle = (product: FlashProductModel) => {
  if (isActionDisabled(product)) {
    return {
      color: '#6b7280'
    }
  }

  return {
    color: '#ffffff'
  }
}

const resolveDetailSessionId = (sessionId?: number) => {
  const next = Number(sessionId || detailSessionId.value || activeSessionId.value || 0)
  return next > 0 ? next : 0
}

const loadFlashDetailSelector = (spuId: number) => {
  const sessionId = resolveDetailSessionId()
  if (!sessionId) return Promise.reject(new Error('秒杀场次缺失'))
  return getFlashProductSelector(sessionId, spuId)
}

const loadFlashDetailSkuSelected = (spuId: number, skuId: number) => {
  const sessionId = resolveDetailSessionId()
  if (!sessionId) return Promise.reject(new Error('秒杀场次缺失'))
  return getFlashProductSkuSelected(sessionId, spuId, skuId)
}

const loadProductsBySession = async (sessionId: number) => {
  if (!sessionId) {
    products.value = []
    return
  }

  const requestId = ++productsRequestSeed
  productsLoading.value = true
  products.value = []

  try {
    const res = await getFlashProductsBySession(sessionId)
    if (requestId !== productsRequestSeed) return
    products.value = res.data || []
  } catch (error) {
    if (requestId !== productsRequestSeed) return
    console.error('[Flash] 获取秒杀商品失败:', error)
    toast('加载秒杀商品失败')
  } finally {
    if (requestId === productsRequestSeed) {
      productsLoading.value = false
    }
  }
}

const loadSessions = async () => {
  sessionsLoading.value = true
  try {
    const res = await getFlashSessions()
    const nextState = res.data || createEmptyFlashSessionsModel()
    sessionsState.value = nextState
    serverTimeOffset.value = nextState.serverTime > 0 ? nextState.serverTime - Date.now() : 0
    updateCurrentTime()

    const keepCurrent = nextState.sessions.some((item) => item.id === activeSessionId.value) ? activeSessionId.value : 0
    const nextSessionId = keepCurrent || pickDefaultFlashSessionId(nextState.sessions, currentTime.value)
    activeSessionId.value = nextSessionId
    autoRefreshTarget = Number(countdownTarget.value || 0)

    await loadProductsBySession(nextSessionId)
  } catch (error) {
    console.error('[Flash] 获取秒杀场次失败:', error)
    toast('加载秒杀场次失败')
    products.value = []
  } finally {
    sessionsLoading.value = false
  }
}

const queryFlashContent = async (pageNo: number) => {
  if (pageNo === 1) {
    await loadSessions()
    paging.value?.complete?.(products.value)
    return
  }

  paging.value?.complete?.([])
}

const handleSessionClick = async (sessionId: number) => {
  if (!sessionId || sessionId === activeSessionId.value) return
  activeSessionId.value = sessionId
  await loadProductsBySession(sessionId)
}

const openFlashProductDetail = async (product: FlashProductModel, options?: { autoOpenSku?: boolean }) => {
  if (!product?.spuId) return

  try {
    const sessionId = resolveDetailSessionId(product.flashSessionId)
    if (!sessionId) {
      toast('秒杀场次信息缺失')
      return
    }

    detailSessionId.value = sessionId
    detailAutoOpenSku.value = Boolean(options?.autoOpenSku)
    showProductDetail.value = true
    const preview = createProductDetailPreview({
      spuId: product.spuId,
      name: product.spuName,
      minPrice: product.flashPrice,
      pic: product.coverPic,
      subTitle: product.attrSummary || '秒杀活动商品',
      categoryName: '秒杀专区'
    })
    selectedProductDetail.value = {
      ...preview,
      hasSkuSelector: true,
      defaultSkuId: product.skuId || undefined
    }

    const res = await getFlashProductDetail(sessionId, product.spuId)
    if (res.data) {
      selectedProductDetail.value = res.data
    }
  } catch (error) {
    console.error('[Flash] 获取商品详情失败:', error)
    toast('加载失败')
  }
}

const handleProductClick = async (product: FlashProductModel) => {
  await openFlashProductDetail(product)
}

const handleFlashPrimaryEntry = async (product: FlashProductModel) => {
  if (isActionDisabled(product)) return
  await openFlashProductDetail(product, { autoOpenSku: true })
}

const handleDetailClose = () => {
  detailAutoOpenSku.value = false
  showProductDetail.value = false
}

const handleFlashPrimaryAction = (_payload: ProductDetailCartSelection) => {
  toast('秒杀购买功能开发中')
}

onMounted(() => {
  startClock()
})

onUnmounted(() => {
  stopClock()
})
</script>

<style lang="scss" scoped>
.flash-sale-view {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: #ffffff;
  overflow: hidden;
}

.chrome-shell {
  background: #ffffff;
  border-bottom: 1rpx solid rgba(17, 24, 39, 0.06);
  flex-shrink: 0;
}

.session-rail {
  background: $app-surface;
  border-bottom: 1rpx solid $theme-gray-100;
  padding: 0;
}

.content {
  flex: 1;
  min-height: 0;
  height: 100%;
  background: #ffffff;
}

.content-inner {
  padding: 24rpx 32rpx calc(60rpx + var(--app-safe-bottom));
  box-sizing: border-box;
  background: #ffffff;
}

.session-scroll {
  width: 100%;
  white-space: nowrap;
}

.session-tabs {
  display: inline-flex;
  gap: 8rpx;
  min-width: 100%;
  padding: 0 16rpx;
}

.session-tab {
  position: relative;
  flex: 0 0 auto;
  min-width: 116rpx;
  padding: 24rpx 16rpx;
  align-items: center;
}

.session-tab__time,
.session-tab__status {
  display: block;
  text-align: center;
}

.session-tab__time {
  font-size: 30rpx;
  font-weight: 600;
  line-height: 1.2;
  color: $theme-gray-400;
  transition: color 0.2s ease;
}

.session-tab__status {
  margin-top: 6rpx;
  font-size: 18rpx;
  font-weight: 500;
  line-height: 1.2;
  color: $theme-gray-300;
  transition: color 0.2s ease;
}

.session-tab__indicator {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 8rpx;
  width: 0;
  height: 4rpx;
  border-radius: var(--app-radius-pill);
  background: $theme-gray-900;
  transition: width 0.2s ease;
}

.session-tab--active .session-tab__time,
.session-tab--active .session-tab__status {
  color: $theme-gray-900;
}

.session-tab--active .session-tab__indicator {
  width: 24rpx;
}

.empty-state {
  margin-top: 24rpx;
  padding: 108rpx 32rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.94);
  text-align: center;
}

.empty-title {
  display: block;
  margin-top: 14rpx;
  font-size: 28rpx;
  font-weight: 700;
  color: $theme-gray-500;
}

.empty-subtitle {
  display: block;
  margin-top: 10rpx;
  font-size: 22rpx;
  color: $theme-gray-300;
}

.product-list {
  margin-top: 24rpx;
  display: flex;
  flex-direction: column;
  padding: 0;
}

.product-list__head {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 20rpx;
}

.product-list__title {
  font-size: 32rpx;
  font-weight: 700;
  color: #111827;
}

.discount-badge {
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(17, 24, 39, 0.88);
}

.discount-badge__text {
  font-size: 18rpx;
  font-weight: 700;
  color: #ffffff;
}

:deep(.product-item__meta) {
  display: none;
}

:deep(.product-item--list .product-item__content) {
  padding-top: 0;
}

:deep(.product-item__footer) {
  align-items: flex-end;
}

:deep(.product-item__footer-action) {
  display: flex;
  align-items: center;
}
</style>
