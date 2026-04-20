<template>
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

  <BaseOverlay :visible="showFlashCheckout" :zIndex="260" swipeBack @back="closeFlashCheckout">
    <CheckoutView
      ref="flashCheckoutViewRef"
      embed
      :confirm-loader="loadFlashCheckoutConfirm"
      submit-button-text="立即抢购"
      processing-text="处理中..."
      :submit-handler="handleFlashCheckoutSubmit"
      @close="closeFlashCheckout"
      @open-address="handleFlashCheckoutAddress"
    />
  </BaseOverlay>

  <BaseOverlay :visible="showFlashAddressList" :zIndex="261" swipeBack @back="closeFlashAddressList">
    <AddressListView
      ref="flashAddressListRef"
      embed
      mode="select"
      @close="closeFlashAddressList"
      @select="handleFlashAddressSelected"
      @open-edit="openFlashAddressEdit"
    />
  </BaseOverlay>

  <BaseOverlay :visible="showFlashAddressEdit" :zIndex="262" swipeBack @back="closeFlashAddressEdit">
    <AddressEditView
      embed
      :addressId="flashAddressEditId"
      @close="closeFlashAddressEdit"
      @saved="handleFlashAddressSaved"
    />
  </BaseOverlay>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { toOrderReceiverFields, type AddressModel } from '@/api/address.mapper'
import {
  getFlashOrderConfirm,
  getFlashProductDetail,
  getFlashProductSelector,
  getFlashProductSkuSelected,
  submitFlashOrder
} from '@/api/flash'
import type { FlashProductModel } from '@/api/flash.mapper'
import type { OrderConfirmModel } from '@/api/order.mapper'
import { PAYMENT_BOOTSTRAP_STORAGE_KEY } from '@/api/order.types'
import { createProductDetailPreview } from '@/api/product.mapper'
import type { ProductDetail, ProductDetailCartSelection, RecommendProduct } from '@/api/product.types'
import BaseOverlay from '@/components/base/BaseOverlay.vue'
import ProductDetailView from '@/components/ui/ProductDetailView.vue'
import AddressEditView from '@/pages/address/components/AddressEditView.vue'
import AddressListView from '@/pages/address/components/AddressListView.vue'
import CheckoutView from '@/pages/order/components/CheckoutView.vue'
import { toast, toastSuccess } from '@/utils/feedback'

const props = withDefaults(
  defineProps<{
    visible?: boolean
    product?: FlashProductModel | null
    autoOpenSku?: boolean
  }>(),
  {
    visible: false,
    product: null,
    autoOpenSku: false
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'open-payment', orderNo: string): void
}>()

type CheckoutViewExpose = InstanceType<typeof CheckoutView> & {
  setAddress?: (addr: AddressModel) => void
}
type AddressListExpose = InstanceType<typeof AddressListView> & {
  reload?: () => void
}

const createEmptyProductDetail = (): ProductDetail => ({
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

const flashCheckoutViewRef = ref<CheckoutViewExpose | null>(null)
const flashAddressListRef = ref<AddressListExpose | null>(null)
const showProductDetail = ref(false)
const showFlashCheckout = ref(false)
const showFlashAddressList = ref(false)
const showFlashAddressEdit = ref(false)
const flashAddressEditId = ref(0)
const detailSessionId = ref(0)
const detailAutoOpenSku = ref(false)
const openRequestSeed = ref(0)
const flashCheckoutRequest = ref<{
  sessionId: number
  spuId: number
  skuId: number
  quantity: number
} | null>(null)
const recommendProducts = ref<RecommendProduct[]>([])
const selectedProductDetail = ref<ProductDetail>(createEmptyProductDetail())

const resetFlowState = () => {
  openRequestSeed.value += 1
  detailSessionId.value = 0
  detailAutoOpenSku.value = false
  showProductDetail.value = false
  showFlashCheckout.value = false
  showFlashAddressList.value = false
  showFlashAddressEdit.value = false
  flashAddressEditId.value = 0
  flashCheckoutRequest.value = null
  recommendProducts.value = []
  selectedProductDetail.value = createEmptyProductDetail()
}

const resolveDetailSessionId = () => {
  const next = Number(detailSessionId.value || props.product?.flashSessionId || 0)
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

const loadFlashCheckoutConfirm = () => {
  const payload = flashCheckoutRequest.value
  if (!payload) return Promise.reject(new Error('秒杀确认参数缺失'))
  return getFlashOrderConfirm(payload.sessionId, payload.spuId, payload.skuId, payload.quantity)
}

const openFlashProductDetail = async (product: FlashProductModel, autoOpenSku: boolean) => {
  const sessionId = Number(product?.flashSessionId || 0)
  const spuId = Number(product?.spuId || 0)
  if (!sessionId || !spuId) {
    toast('秒杀场次信息缺失')
    emit('close')
    return
  }

  const requestId = openRequestSeed.value + 1
  openRequestSeed.value = requestId
  detailSessionId.value = sessionId
  detailAutoOpenSku.value = autoOpenSku
  showProductDetail.value = true
  selectedProductDetail.value = {
    ...createProductDetailPreview({
      spuId,
      name: product.spuName,
      minPrice: product.flashPrice,
      pic: product.coverPic,
      subTitle: product.attrSummary || '秒杀活动商品',
      categoryName: '秒杀专区'
    }),
    hasSkuSelector: true,
    defaultSkuId: product.skuId || undefined
  }

  try {
    const res = await getFlashProductDetail(sessionId, spuId)
    if (requestId !== openRequestSeed.value || !props.visible) return
    if (res.data) {
      selectedProductDetail.value = res.data
    }
  } catch (error) {
    if (requestId !== openRequestSeed.value || !props.visible) return
    console.error('[Flash] 获取商品详情失败:', error)
    toast('加载失败')
  }
}

const handleDetailClose = () => {
  detailAutoOpenSku.value = false
  showProductDetail.value = false
  emit('close')
}

const closeFlashAddressList = () => {
  showFlashAddressList.value = false
}

const closeFlashAddressEdit = () => {
  showFlashAddressEdit.value = false
  flashAddressEditId.value = 0
}

const closeFlashCheckout = () => {
  showFlashCheckout.value = false
  closeFlashAddressList()
  closeFlashAddressEdit()
}

const cachePaymentBootstrap = (payload: { orderNo: string }) => {
  const orderNo = String(payload?.orderNo || '').trim()
  if (!orderNo) return
  uni.setStorageSync(PAYMENT_BOOTSTRAP_STORAGE_KEY, payload)
}

const openFlashAddressEdit = (id?: number) => {
  flashAddressEditId.value = Number(id || 0)
  showFlashAddressEdit.value = true
}

const handleFlashAddressSaved = () => {
  closeFlashAddressEdit()
  flashAddressListRef.value?.reload?.()
}

const handleFlashAddressSelected = (address: AddressModel) => {
  flashCheckoutViewRef.value?.setAddress?.(address)
  closeFlashAddressList()
}

const handleFlashCheckoutAddress = () => {
  showFlashAddressList.value = true
}

const handleFlashCheckoutSubmit = async (payload: { address: AddressModel | null; confirmData: OrderConfirmModel | null }) => {
  const request = flashCheckoutRequest.value
  if (!request) {
    toast('秒杀确认参数缺失')
    return
  }

  if (!payload.address) {
    toast('请选择收货地址')
    return
  }

  const requestId = String(payload.confirmData?.requestId || '').trim()
  if (!requestId) {
    toast('订单信息异常，请重试')
    return
  }

  const res = await submitFlashOrder({
    sessionId: request.sessionId,
    skuId: request.skuId,
    quantity: request.quantity,
    requestId,
    ...toOrderReceiverFields(payload.address)
  })

  const submitResult = res.data
  const orderNo = String(submitResult?.orderNo || '').trim()
  if (!submitResult || !orderNo) {
    toast('订单编号缺失，请重试')
    return
  }

  cachePaymentBootstrap(submitResult)
  toastSuccess('下单成功，请完成支付')
  flashCheckoutRequest.value = null
  closeFlashCheckout()
  emit('close')
  emit('open-payment', orderNo)
}

const handleFlashPrimaryAction = async (payload: ProductDetailCartSelection) => {
  const sessionId = resolveDetailSessionId()
  const spuId = Number(payload.product?.id || 0)
  const skuId = Number(payload.skuId || 0)
  const quantity = Math.max(1, Number(payload.qty || 1))

  if (!sessionId || !spuId || !skuId) {
    toast('秒杀确认参数缺失')
    return
  }

  flashCheckoutRequest.value = {
    sessionId,
    spuId,
    skuId,
    quantity
  }

  detailAutoOpenSku.value = false
  showProductDetail.value = false
  showFlashCheckout.value = true
}

watch(
  () => [props.visible, props.product?.id, props.product?.spuId, props.product?.flashSessionId, props.autoOpenSku] as const,
  ([visible]) => {
    if (!visible) {
      resetFlowState()
      return
    }

    const product = props.product
    if (!product?.spuId || !product?.flashSessionId) return
    void openFlashProductDetail(product, Boolean(props.autoOpenSku))
  },
  { immediate: true }
)
</script>
