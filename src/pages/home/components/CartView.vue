<template>
  <view class="cart-view" @touchstart.capture="handleRootTouchStart">
    <BasePagingView
      ref="paging"
      v-model="pagingList"
      topOffset="0px"
      :top-offset-animated="false"
      :auto="false"
      :hide-empty-view="true"
      :fixed="false"
      :default-page-size="PAGE_SIZE"
      class="cart-paging"
      @query="queryCart"
    >
      <view class="cart-content">
        <view v-if="loaded && visibleItems.length === 0" class="empty">
          <text class="empty-title">购物车空空的</text>
          <text class="empty-desc">去挑几件喜欢的商品吧</text>
        </view>

        <view v-else class="cart-list">
          <view
            v-for="item in visibleItems"
            :key="item.key"
            class="cart-swipe-row"
            :data-swipe-key="item.key"
            @touchstart="handleSwipeStart(item.key, $event)"
            @touchmove="handleSwipeMove(item.key, $event)"
            @touchend="handleSwipeEnd(item.key)"
            @touchcancel="handleSwipeEnd(item.key)"
          >
            <view
              class="cart-delete-action"
              :class="{
                'is-visible': isDeleteActionVisible(item.key),
                'is-interactive': isSwipeBlocking(item.key)
              }"
              :style="getDeleteActionStyle(item.key)"
            >
              <view
                class="cart-delete-btn"
                :class="{ 'is-disabled': deletingKeys[item.key] === true }"
                @touchend.stop.prevent="handleDeleteTap(item.key, $event)"
                @click.stop.prevent="handleDeleteTap(item.key, $event)"
              >
                <view class="cart-delete-text-group" :style="getDeleteTextStyle(item.key)">
                  <text class="cart-delete-text">删</text>
                  <text class="cart-delete-text">除</text>
                </view>
              </view>
            </view>

            <view class="cart-swipe-content" :style="getSwipeStyle(item.key)">
              <view
                v-if="isSwipeBlocking(item.key)"
                class="cart-swipe-mask"
                @touchend.stop.prevent="handleContentMaskClose(item.key, $event)"
                @click.stop.prevent="handleContentMaskClose(item.key, $event)"
              />
              <BaseCard
                class="cart-item"
                :class="{ 'is-unselected': !item.selected }"
                padding="24rpx"
                border="var(--app-border-card)"
                shadow="var(--app-shadow-md)"
              >
                <BasePressable class="check-wrap" :pressed-scale="0.98" @click="toggleItemSelected(item.key)">
                  <view class="check" :class="{ checked: item.selected }">
                    <AppIcon v-if="item.selected" name="check" :size="14" color="#fff" />
                  </view>
                </BasePressable>

                <BaseImage
                  :src="item.pic"
                  mode="aspectFill"
                  radius-preset="thumb"
                  blend-mode="multiply"
                  class="img-box"
                  @click="openDetail(item)"
                />

                <view class="info" @click="openDetail(item)">
                  <text class="name">{{ item.name }}</text>
                  <text class="meta">{{ formatMeta(item) }}</text>

                  <view class="bottom-row" @click.stop>
                    <text class="price">￥{{ formatPrice(item.price) }}</text>

                    <view class="qty-stepper">
                      <BasePressable
                        class="qty-btn"
                        :disabled="item.qty <= 1 || updatingQtyKeys[item.key] === true"
                        :pressed-scale="0.96"
                        pressed-bg-color="var(--app-field-bg)"
                        @click="decreaseQty(item.key)"
                      >
                        <AppIcon name="minus" :size="14" color="#4b5563" />
                      </BasePressable>

                      <input
                        :value="qtyDrafts[item.key] ?? String(item.qty)"
                        class="qty-input"
                        type="number"
                        confirm-type="done"
                        :disabled="updatingQtyKeys[item.key] === true"
                        @click.stop
                        @touchstart.stop
                        @focus="handleQtyFocus(item)"
                        @input="handleQtyInput(item.key, $event)"
                        @blur="submitQtyInput(item)"
                        @confirm="submitQtyInput(item)"
                      />

                      <BasePressable
                        class="qty-btn"
                        :disabled="updatingQtyKeys[item.key] === true"
                        :pressed-scale="0.96"
                        pressed-bg-color="var(--app-field-bg)"
                        @click="increaseQty(item.key)"
                      >
                        <AppIcon name="plus" :size="14" color="#4b5563" />
                      </BasePressable>
                    </view>
                  </view>
                </view>
              </BaseCard>
            </view>
          </view>
        </view>
      </view>
    </BasePagingView>

    <BaseActionBar
      v-if="cart.totalItems.value > 0"
      fixed
      density="compact"
      mode="glass"
      :safe-bottom="false"
      fixed-bottom="var(--app-tabbar-height)"
      class="cart-footer"
    >
      <BasePressable class="select-all" :pressed-scale="0.98" @click="toggleAll">
        <view class="check" :class="{ checked: cart.allSelected.value }">
          <AppIcon v-if="cart.allSelected.value" name="check" :size="14" color="#fff" />
        </view>
        <text class="select-all-text">全选</text>
      </BasePressable>

      <view class="amount-value">￥{{ totalText }}</view>

      <BaseButton
        variant="primary"
        :disabled="cart.selectedCount.value === 0"
        :custom-style="{ width: '320rpx', height: '84rpx', borderRadius: '42rpx', flexShrink: '0' }"
        :label-style="{ fontSize: '28rpx', fontWeight: '700', letterSpacing: '0.02em' }"
        @click="handleCheckout"
      >
        结算（{{ selectedSkuCount }}）
      </BaseButton>
    </BaseActionBar>

    <ProductDetailView
      :visible="showDetail"
      :product="detailProduct"
      :recommend-products="recommendProducts"
      @close="showDetail = false"
      @add-to-cart="handleAddToCart"
    />
  </view>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import type { ProductDetail, RecommendProduct } from '@/api/product.types'
import { getProductDetail } from '@/api/product.api'
import { convertToProductDetail, createProductDetailPreview } from '@/api/product.mapper'
import { mockRecommendProducts } from '@/api/product.mock'
import type { CartItem } from '@/stores/cart'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseImage from '@/components/base/BaseImage.vue'
import BasePagingView from '@/components/base/BasePagingView.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import { buildUrl, checkLogin } from '@/utils/auth'
import { toast, toastSuccess } from '@/utils/feedback'
import { provideSwipeGestureTracking } from '@/utils/swipeGesture'

const PAGE_SIZE = 20
const SWIPE_ACTION_WIDTH = 68
const SWIPE_TRIGGER_DISTANCE = SWIPE_ACTION_WIDTH * 0.42
const SWIPE_REVEAL_DURATION = 320
const SWIPE_HIDE_DURATION = 240
const SWIPE_HANDOFF_HIDE_DURATION = 250
const SWIPE_ACTIVE_EPSILON = 0.5
const TAP_CLOSE_SUPPRESS_MS = 260
const DELETE_TAP_SUPPRESS_MS = 320

const cart = useCartStore()
const user = useUserStore()
const paging = ref<any>(null)
const pagingList = ref<CartItem[]>([])
const loaded = ref(false)
const showDetail = ref(false)
const qtyDrafts = ref<Record<string, string>>({})
const deletingKeys = ref<Record<string, boolean>>({})
const updatingQtyKeys = ref<Record<string, boolean>>({})
const editingQtyKey = ref('')
const swipeTracking = ref(false)
const swipeOpenKey = ref('')
const swipeClosingKey = ref('')
const swipeLeavingKey = ref('')
const swipeLeavingOffset = ref(0)
const swipeState = reactive({
  key: '',
  startX: 0,
  startY: 0,
  startOffset: 0,
  currentOffset: 0,
  targetOffset: 0,
  dragging: false,
  locked: false
})
const swipeAnimation = reactive({
  frameId: 0,
  lastTimestamp: 0
})
const swipeLeavingAnimation = reactive({
  frameId: 0,
  lastTimestamp: 0
})

let suppressTapUntil = 0
let deleteTapUntil = 0

provideSwipeGestureTracking(swipeTracking)

const emit = defineEmits<{
  (e: 'checkout'): void
}>()

const visibleItems = computed(() => cart.items.value)
const detailProduct = ref<ProductDetail>({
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
const recommendProducts = ref<RecommendProduct[]>(mockRecommendProducts)

const requestReload = async (clearList = false, silent = false) => {
  if (!silent) loaded.value = false
  if (clearList) pagingList.value = []
  await paging.value?.reload?.()
}

onMounted(() => {
  void requestReload(true)
})

watch(
  () => user.isLoggedIn.value,
  () => {
    void requestReload(false, true)
  }
)

watch(
  () => visibleItems.value.map((item) => ({ key: item.key, qty: item.qty })),
  (items) => {
    const nextDrafts: Record<string, string> = {}
    for (const item of items) {
      nextDrafts[item.key] =
        editingQtyKey.value === item.key ? qtyDrafts.value[item.key] ?? String(item.qty) : String(item.qty)
    }
    qtyDrafts.value = nextDrafts
  },
  { immediate: true }
)

const queryCart = async (pageNo: number, pageSize: number) => {
  const result = await cart.syncFromServer({
    pageNum: pageNo,
    pageSize,
    preservePending: pageNo === 1
  })
  const list = Array.isArray(result?.list) ? result.list : []
  const total = Number(result?.total ?? list.length)
  loaded.value = true
  await paging.value?.completeByTotal?.(list, Number.isFinite(total) && total >= 0 ? total : list.length)
}

const formatPrice = (value: number) => {
  const n = Number(value || 0)
  if (!Number.isFinite(n)) return '0.00'
  return n.toFixed(2)
}

const formatMeta = (item: CartItem) => {
  const parts = [item.spec, item.size].map((value) => String(value || '').trim()).filter(Boolean)
  return parts.length ? parts.join(' / ') : '默认规格'
}

const totalText = computed(() => Number(cart.selectedTotal.value || 0).toFixed(2))
const selectedSkuCount = computed(() => cart.items.value.filter((item) => item.selected).length)

const getEventSwipeKey = (event: any) => {
  let node = event?.target as any
  while (node) {
    const datasetKey = node?.dataset?.swipeKey
    const attrKey = node?.getAttribute?.('data-swipe-key')
    const key = datasetKey || attrKey
    if (key) return String(key)
    node = node.parentNode
  }
  return ''
}

const hasSwipeMotion = () =>
  Math.abs(swipeState.currentOffset) > SWIPE_ACTIVE_EPSILON ||
  Math.abs(swipeState.targetOffset) > SWIPE_ACTIVE_EPSILON

const getActiveSwipeKey = () => {
  if (swipeOpenKey.value) return swipeOpenKey.value
  if (swipeClosingKey.value) return swipeClosingKey.value
  return hasSwipeMotion() ? swipeState.key : ''
}

const scheduleSwipeClose = () => {
  const activeKey = getActiveSwipeKey()
  if (!activeKey && !hasSwipeMotion()) return
  if (!swipeState.key) swipeState.key = activeKey
  swipeClosingKey.value = activeKey
  swipeOpenKey.value = ''
  swipeTracking.value = false
  setSwipeTargetOffset(0)
}

const closeSwipeAction = () => {
  swipeOpenKey.value = ''
  swipeClosingKey.value = ''
  swipeLeavingKey.value = ''
  swipeLeavingOffset.value = 0
  swipeState.currentOffset = 0
  swipeState.targetOffset = 0
  swipeState.key = ''
  swipeTracking.value = false
  stopSwipeAnimation()
  stopLeavingSwipeAnimation()
}

const consumeSwipeAction = () => {
  if (!getActiveSwipeKey() && !hasSwipeMotion()) return false
  scheduleSwipeClose()
  return true
}

const normalizeQtyDraft = (value: unknown) => {
  const digits = String(value ?? '').replace(/\D+/g, '')
  if (!digits) return ''
  const normalized = String(Number.parseInt(digits, 10) || 0)
  return normalized === '0' ? '' : normalized
}

const clampProgress = (value: number) => Math.min(1, Math.max(0, value))

const easeOutCubic = (value: number) => 1 - Math.pow(1 - value, 3)

const clampSwipeOffset = (offset: number) => Math.max(-SWIPE_ACTION_WIDTH, Math.min(0, offset))

const applySwipeDamping = (offset: number) => {
  if (offset >= 0) return 0

  const distance = Math.abs(offset)
  const progress = clampProgress(distance / SWIPE_ACTION_WIDTH)
  if (progress <= 0.64) {
    const headProgress = progress / 0.64
    return -(SWIPE_ACTION_WIDTH * 0.94 * easeOutCubic(headProgress))
  }

  const tailProgress = (progress - 0.64) / 0.36
  return -(SWIPE_ACTION_WIDTH * (0.94 + tailProgress * 0.06))
}

const getSwipeOffset = (key: string) => {
  if (swipeState.key === key) return swipeState.currentOffset
  if (swipeLeavingKey.value === key) return swipeLeavingOffset.value
  return swipeOpenKey.value === key ? -SWIPE_ACTION_WIDTH : 0
}

const stopSwipeAnimation = () => {
  if (!swipeAnimation.frameId) return
  cancelAnimationFrame(swipeAnimation.frameId)
  swipeAnimation.frameId = 0
  swipeAnimation.lastTimestamp = 0
}

const stopLeavingSwipeAnimation = () => {
  if (!swipeLeavingAnimation.frameId) return
  cancelAnimationFrame(swipeLeavingAnimation.frameId)
  swipeLeavingAnimation.frameId = 0
  swipeLeavingAnimation.lastTimestamp = 0
}

const getSwipeAnimationFactor = (deltaMs: number, duration: number) => {
  const normalized = Math.max(1, deltaMs) / duration
  return Math.min(0.42, Math.max(0.16, 1 - Math.pow(0.001, normalized)))
}

const getLeavingSwipeAnimationFactor = (deltaMs: number) => {
  const normalized = Math.max(1, deltaMs) / SWIPE_HANDOFF_HIDE_DURATION
  return Math.min(0.3, Math.max(0.1, 1 - Math.pow(0.01, normalized)))
}

const runSwipeAnimation = (timestamp: number) => {
  if (!swipeAnimation.lastTimestamp) swipeAnimation.lastTimestamp = timestamp

  const deltaMs = Math.max(1, timestamp - swipeAnimation.lastTimestamp)
  swipeAnimation.lastTimestamp = timestamp

  const delta = swipeState.targetOffset - swipeState.currentOffset
  if (Math.abs(delta) <= 0.4) {
    swipeState.currentOffset = swipeState.targetOffset
    stopSwipeAnimation()
    if (!swipeState.dragging) {
      if (swipeState.currentOffset === 0 && !swipeOpenKey.value) {
        swipeClosingKey.value = ''
        swipeState.key = ''
      }
      if (swipeState.currentOffset === -SWIPE_ACTION_WIDTH && swipeOpenKey.value === swipeState.key) {
        swipeClosingKey.value = ''
        swipeState.key = ''
      }
    }
    return
  }

  const duration = delta < 0 ? SWIPE_REVEAL_DURATION : SWIPE_HIDE_DURATION
  const factor = getSwipeAnimationFactor(deltaMs, duration)
  swipeState.currentOffset += delta * factor
  swipeAnimation.frameId = requestAnimationFrame(runSwipeAnimation)
}

const runLeavingSwipeAnimation = (timestamp: number) => {
  if (!swipeLeavingAnimation.lastTimestamp) swipeLeavingAnimation.lastTimestamp = timestamp

  const deltaMs = Math.max(1, timestamp - swipeLeavingAnimation.lastTimestamp)
  swipeLeavingAnimation.lastTimestamp = timestamp

  const factor = getLeavingSwipeAnimationFactor(deltaMs)
  swipeLeavingOffset.value += (0 - swipeLeavingOffset.value) * factor

  if (Math.abs(swipeLeavingOffset.value) <= SWIPE_ACTIVE_EPSILON) {
    swipeLeavingOffset.value = 0
    swipeLeavingKey.value = ''
    stopLeavingSwipeAnimation()
    return
  }

  swipeLeavingAnimation.frameId = requestAnimationFrame(runLeavingSwipeAnimation)
}

const ensureSwipeAnimation = () => {
  if (swipeAnimation.frameId) return
  swipeAnimation.lastTimestamp = 0
  swipeAnimation.frameId = requestAnimationFrame(runSwipeAnimation)
}

const startLeavingSwipeAnimation = (key: string, offset: number) => {
  if (Math.abs(offset) <= SWIPE_ACTIVE_EPSILON) {
    swipeLeavingKey.value = ''
    swipeLeavingOffset.value = 0
    stopLeavingSwipeAnimation()
    return
  }

  stopLeavingSwipeAnimation()
  swipeLeavingKey.value = key
  swipeLeavingOffset.value = offset
  swipeLeavingAnimation.lastTimestamp = 0
  swipeLeavingAnimation.frameId = requestAnimationFrame(runLeavingSwipeAnimation)
}

const setSwipeTargetOffset = (offset: number) => {
  swipeState.targetOffset = clampSwipeOffset(offset)
  ensureSwipeAnimation()
}

const getSwipeStyle = (key: string) => ({
  transform: `translateX(${getSwipeOffset(key)}px)`
})

const isSwipeBlocking = (key: string) => swipeOpenKey.value === key || swipeClosingKey.value === key

const isDeleteActionVisible = (key: string) =>
  isSwipeBlocking(key) || swipeLeavingKey.value === key || (swipeState.key === key && hasSwipeMotion())

const getDeleteActionStyle = (key: string) => {
  const rawProgress = clampProgress((Math.abs(getSwipeOffset(key)) - 10) / (SWIPE_ACTION_WIDTH - 10))
  const progress = easeOutCubic(rawProgress)
  return {
    transform: `scaleX(${progress})`
  }
}

const getDeleteTextStyle = (key: string) => {
  const rawProgress = clampProgress(Math.abs(getSwipeOffset(key)) / SWIPE_ACTION_WIDTH)
  const delayedProgress = rawProgress <= 0.58 ? 0 : (rawProgress - 0.58) / 0.42
  const progress = easeOutCubic(clampProgress(delayedProgress))
  return {
    opacity: String(progress),
    transform: `translateX(${(1 - progress) * 12}px) scale(${0.94 + progress * 0.06})`
  }
}

const withQtyUpdating = async (key: string, nextQty: number) => {
  if (updatingQtyKeys.value[key]) return

  updatingQtyKeys.value = {
    ...updatingQtyKeys.value,
    [key]: true
  }

  try {
    const ok = await cart.setQty(key, nextQty)
    if (!ok) toast('数量更新失败，请重试')
  } finally {
    const next = { ...updatingQtyKeys.value }
    delete next[key]
    updatingQtyKeys.value = next
  }
}

const handleQtyFocus = (item: CartItem) => {
  consumeSwipeAction()
  editingQtyKey.value = item.key
  qtyDrafts.value = {
    ...qtyDrafts.value,
    [item.key]: String(item.qty)
  }
}

const handleQtyInput = (key: string, event: any) => {
  qtyDrafts.value = {
    ...qtyDrafts.value,
    [key]: normalizeQtyDraft(event?.detail?.value)
  }
}

const submitQtyInput = async (item: CartItem) => {
  const raw = qtyDrafts.value[item.key] ?? String(item.qty)
  const nextQty = Math.max(1, Number.parseInt(raw || '1', 10) || 1)

  qtyDrafts.value = {
    ...qtyDrafts.value,
    [item.key]: String(nextQty)
  }

  if (editingQtyKey.value === item.key) editingQtyKey.value = ''
  if (item.qty === nextQty) return

  await withQtyUpdating(item.key, nextQty)
}

const increaseQty = async (key: string) => {
  if (consumeSwipeAction()) return
  const item = cart.items.value.find((current) => current.key === key)
  if (!item) return
  await withQtyUpdating(key, item.qty + 1)
}

const decreaseQty = async (key: string) => {
  if (consumeSwipeAction()) return
  const item = cart.items.value.find((current) => current.key === key)
  if (!item) return
  await withQtyUpdating(key, item.qty - 1)
}

const toggleItemSelected = (key: string) => {
  if (consumeSwipeAction()) return
  cart.toggleSelected(key)
}

const handleRootTouchStart = (event: any) => {
  if ((!getActiveSwipeKey() && !hasSwipeMotion()) || swipeState.dragging) return
  const touchedKey = getEventSwipeKey(event)
  if (touchedKey === swipeOpenKey.value || touchedKey === swipeClosingKey.value) return
  scheduleSwipeClose()
}

const handleContentMaskClose = (key: string, event: any) => {
  if (!isSwipeBlocking(key)) return
  suppressTapUntil = Date.now() + TAP_CLOSE_SUPPRESS_MS
  event?.preventDefault?.()
  event?.stopPropagation?.()
  scheduleSwipeClose()
}

const handleSwipeStart = (key: string, event: any) => {
  const touch = event?.touches?.[0]
  if (!touch) return

  const activeKey = getActiveSwipeKey()
  const sameKeyOffset = getSwipeOffset(key)
  const canResumeSameKey = activeKey === key || sameKeyOffset < -SWIPE_ACTIVE_EPSILON

  if (activeKey && activeKey !== key) {
    startLeavingSwipeAnimation(activeKey, getSwipeOffset(activeKey))
    swipeOpenKey.value = ''
    swipeClosingKey.value = ''
    swipeState.currentOffset = 0
    swipeState.targetOffset = 0
    swipeState.key = ''
    swipeTracking.value = false
    stopSwipeAnimation()
  }

  if (swipeClosingKey.value === key) {
    stopSwipeAnimation()
    swipeClosingKey.value = ''
  }

  stopSwipeAnimation()

  swipeState.key = key
  swipeState.startX = Number(touch.clientX || 0)
  swipeState.startY = Number(touch.clientY || 0)
  swipeState.startOffset = canResumeSameKey ? sameKeyOffset : 0
  swipeState.currentOffset = swipeState.startOffset
  swipeState.targetOffset = swipeState.startOffset
  swipeState.dragging = false
  swipeState.locked = false
}

const handleSwipeMove = (key: string, event: any) => {
  if (swipeState.key !== key || swipeState.locked) return

  const touch = event?.touches?.[0]
  if (!touch) return

  const deltaX = Number(touch.clientX || 0) - swipeState.startX
  const deltaY = Number(touch.clientY || 0) - swipeState.startY

  if (!swipeState.dragging) {
    if (Math.abs(deltaX) < 4 && Math.abs(deltaY) < 4) return
    if (Math.abs(deltaX) <= Math.abs(deltaY) * 0.92) {
      if (swipeOpenKey.value === key || Math.abs(getSwipeOffset(key)) > SWIPE_ACTIVE_EPSILON) scheduleSwipeClose()
      swipeState.locked = true
      swipeTracking.value = false
      return
    }
  }

  swipeState.dragging = true
  swipeTracking.value = true
  event?.preventDefault?.()
  const nextOffset = clampSwipeOffset(swipeState.startOffset + deltaX)
  setSwipeTargetOffset(applySwipeDamping(nextOffset))
}

const handleSwipeEnd = (key: string) => {
  if (swipeState.key !== key) return

  if (swipeState.dragging) {
    suppressTapUntil = Date.now() + 180
    const settledOffset = Math.min(swipeState.currentOffset, swipeState.targetOffset)
    swipeOpenKey.value = settledOffset <= -SWIPE_TRIGGER_DISTANCE ? key : ''
    setSwipeTargetOffset(swipeOpenKey.value === key ? -SWIPE_ACTION_WIDTH : 0)
  }

  swipeState.dragging = false
  swipeState.locked = false
  swipeTracking.value = false
}

const toggleAll = () => {
  consumeSwipeAction()
  cart.setAllSelected(!cart.allSelected.value)
}

const openDetail = async (item: CartItem) => {
  if (Date.now() < suppressTapUntil) return
  if (consumeSwipeAction()) return
  if (!item?.spuId) return

  showDetail.value = true
  detailProduct.value = createProductDetailPreview({
    spuId: item.spuId,
    name: item.name,
    minPrice: item.price,
    pic: item.pic
  })

  try {
    const res = await getProductDetail(item.spuId)
    if (res.data) detailProduct.value = convertToProductDetail(res.data)
  } catch {
    toast('加载商品详情失败')
  }
}

const handleAddToCart = async (payload: { product: ProductDetail; spec: string; size: string; qty: number }) => {
  await cart.addFromProductDetail(payload)
  toastSuccess('已加入购物车')
  await requestReload(false, true)
}

const handleRemoveItem = async (key: string) => {
  if (deletingKeys.value[key]) return
  closeSwipeAction()
  deletingKeys.value = {
    ...deletingKeys.value,
    [key]: true
  }

  try {
    const ok = await cart.removeItem(key)
    if (!ok) {
      toast('删除失败，请重试')
    } else {
      toastSuccess('已删除')
    }
  } finally {
    const next = { ...deletingKeys.value }
    delete next[key]
    deletingKeys.value = next
  }
}

const handleDeleteTap = (key: string, event: any) => {
  if (Date.now() < deleteTapUntil) return
  deleteTapUntil = Date.now() + DELETE_TAP_SUPPRESS_MS
  suppressTapUntil = deleteTapUntil
  event?.preventDefault?.()
  event?.stopPropagation?.()
  void handleRemoveItem(key)
}

const handleCheckout = () => {
  if (consumeSwipeAction()) return
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Cart', overlay: 'checkout' })
  if (!checkLogin({ redirectUrl })) return
  emit('checkout')
}
</script>

<style lang="scss" scoped>
.cart-view {
  height: 100%;
  width: 100%;
  background: $theme-gray-50;
  position: relative;
}

.cart-paging {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.cart-content {
  padding: 24rpx 32rpx calc(116rpx + var(--app-tabbar-height) + var(--app-bottom-gap));
  box-sizing: border-box;
}

.empty {
  padding-top: 40rpx;
  text-align: center;
}

.empty-title {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: $theme-gray-900;
  margin-bottom: 12rpx;
}

.empty-desc {
  font-size: 22rpx;
  color: $theme-gray-500;
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.cart-swipe-row {
  position: relative;
  overflow: hidden;
  border-radius: var(--app-radius-lg);
  touch-action: pan-y;
}

.cart-delete-action {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 136rpx;
  display: flex;
  justify-content: flex-end;
  background: #dc2626;
  border-radius: 0 var(--app-radius-lg) var(--app-radius-lg) 0;
  overflow: hidden;
  pointer-events: none;
  transform-origin: right center;
}

.cart-delete-action.is-interactive {
  pointer-events: auto;
}

.cart-delete-btn {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #dc2626;
  -webkit-tap-highlight-color: transparent;
}

.cart-delete-btn.is-disabled {
  opacity: 0.6;
  pointer-events: none;
}

.cart-delete-text-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rpx;
  will-change: transform, opacity;
}

.cart-delete-text {
  font-size: 24rpx;
  font-weight: 700;
  color: #fff;
}

.cart-swipe-content {
  position: relative;
  z-index: 1;
  width: 100%;
}

.cart-swipe-mask {
  position: absolute;
  inset: 0;
  z-index: 3;
  background: transparent;
}

.cart-item {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
  width: 100%;
  box-sizing: border-box;
}

.cart-item.is-unselected {
  background: rgba(255, 255, 255, 0.92);
}

.cart-item.is-unselected .img-box,
.cart-item.is-unselected .info {
  opacity: 0.58;
}

.check-wrap {
  align-self: center;
}

.check {
  width: 36rpx;
  height: 36rpx;
  border-radius: var(--app-radius-xs);
  border: 1rpx solid $theme-gray-300;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;

  &.checked {
    background: #111827;
    border-color: #111827;
  }
}

.img-box {
  width: 140rpx;
  height: 168rpx;
  background: $theme-gray-100;
  flex-shrink: 0;
}

.info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 26rpx;
  font-weight: 700;
  line-height: 1.45;
  color: $theme-gray-900;
}

.meta {
  font-size: 20rpx;
  color: $theme-gray-400;
}

.bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-top: 4rpx;
}

.price {
  @include app-price-text;
  font-size: 34rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

.qty-stepper {
  display: flex;
  align-items: center;
  height: 56rpx;
  border: 1rpx solid $theme-gray-200;
  border-radius: var(--app-radius-sm);
  overflow: hidden;
  background: $app-surface;
  flex-shrink: 0;
}

.qty-btn {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-input {
  width: 96rpx;
  height: 56rpx;
  text-align: center;
  font-size: 22rpx;
  font-weight: 600;
  color: $theme-gray-900;
  background: transparent;
}

.cart-footer {
  box-shadow: var(--app-shadow-actionbar);
}

.select-all {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.select-all-text {
  font-size: 20rpx;
  font-weight: 600;
  color: $theme-gray-900;
}

.amount-value {
  @include app-price-text;
  margin-left: 12rpx;
  font-size: 38rpx;
  font-weight: 700;
  color: $theme-gray-900;
}

</style>
