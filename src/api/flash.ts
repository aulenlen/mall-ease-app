import { get, post, type ResponseData } from '@/utils/request'
import { buildApiPath } from './api-config'
import {
  convertToFlashOrderConfirm,
  convertToFlashProductDetail,
  convertToFlashProductSelector,
  convertToFlashSkuSelected,
  toFlashProductModel,
  toFlashSessionsModel,
  type FlashProductModel,
  type FlashSessionsModel
} from './flash.mapper'
import type {
  FlashPortalDetailRespVO,
  FlashOrderConfirmRespVO,
  FlashOrderSubmitReqVO,
  FlashOrderSubmitRespVO,
  FlashPortalProductRespVO,
  FlashPortalSelectorRespVO,
  FlashPortalSessionsRespVO,
  FlashPortalSkuSelectedRespVO
} from './flash.types'
import {
  buildPaymentBootstrapFromSubmitOrder,
  type OrderConfirmModel,
  type PaymentPageBootstrap
} from './order.mapper'
import type { ProductDetail, ProductSelectorModel, ProductSkuSelectedModel } from './product.types'

export function getFlashSessions() {
  return get<FlashPortalSessionsRespVO>(buildApiPath('APP', '/flash/sessions')).then(
    (res): ResponseData<FlashSessionsModel> => ({
      ...res,
      data: toFlashSessionsModel(res.data)
    })
  )
}

export function getFlashProductsBySession(sessionId: number) {
  return get<FlashPortalProductRespVO[]>(buildApiPath('APP', `/flash/sessions/${sessionId}/products`)).then(
    (res): ResponseData<FlashProductModel[]> => ({
      ...res,
      data: (res.data || []).map(toFlashProductModel)
    })
  )
}

export function getFlashProductDetail(sessionId: number, spuId: number) {
  return get<FlashPortalDetailRespVO>(buildApiPath('APP', `/flash/products/${sessionId}/${spuId}`)).then(
    (res): ResponseData<ProductDetail> => ({
      ...res,
      data: convertToFlashProductDetail(res.data)
    })
  )
}

export function getFlashProductSelector(sessionId: number, spuId: number) {
  return get<FlashPortalSelectorRespVO>(buildApiPath('APP', `/flash/products/${sessionId}/${spuId}/selector`)).then(
    (res): ResponseData<ProductSelectorModel> => ({
      ...res,
      data: convertToFlashProductSelector(res.data)
    })
  )
}

export function getFlashProductSkuSelected(sessionId: number, spuId: number, skuId: number) {
  return get<FlashPortalSkuSelectedRespVO>(
    buildApiPath('APP', `/flash/products/${sessionId}/${spuId}/sku-selected`),
    { skuId }
  ).then(
    (res): ResponseData<ProductSkuSelectedModel> => ({
      ...res,
      data: convertToFlashSkuSelected(res.data)
    })
  )
}

export function getFlashOrderConfirm(sessionId: number, spuId: number, skuId: number, quantity = 1) {
  return get<FlashOrderConfirmRespVO>(buildApiPath('APP', '/flash/confirm'), {
    sessionId,
    spuId,
    skuId,
    quantity
  }).then(
    (res): ResponseData<OrderConfirmModel> => ({
      ...res,
      data: convertToFlashOrderConfirm(res.data)
    })
  )
}

export function submitFlashOrder(data: FlashOrderSubmitReqVO) {
  return post<FlashOrderSubmitRespVO>(buildApiPath('APP', '/flash/orders'), data).then(
    (res): ResponseData<PaymentPageBootstrap> => ({
      ...res,
      data: buildPaymentBootstrapFromSubmitOrder(res.data)
    })
  )
}
