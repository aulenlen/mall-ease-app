import { get, post, type ResponseData } from '@/utils/request'
import { buildApiPath } from './api-config'
import type {
  OrderConfirmRespVO,
  OrderPageRespVO,
  OrderSubmitReqVO,
  OrderSubmitRespVO
} from './order.types'
import {
  buildPaymentBootstrapFromSubmitOrder,
  convertToOrderConfirmModel,
  convertToOrderDetail,
  convertToOrderPageModel,
  type OrderConfirmModel,
  type OrderDetailModel,
  type OrderPageModel,
  type PaymentPageBootstrap
} from './order.mapper'
import type { OrderStatus, OrderRespVO } from './order.types'

export function getOrderConfirm() {
  return get<OrderConfirmRespVO>(buildApiPath('TRADE', '/orders/confirm')).then((res): ResponseData<OrderConfirmModel> => ({
    ...res,
    data: convertToOrderConfirmModel(res.data)
  }))
}

export function submitOrder(data: OrderSubmitReqVO) {
  return post<OrderSubmitRespVO>(buildApiPath('TRADE', '/orders'), data).then((res): ResponseData<PaymentPageBootstrap> => ({
    ...res,
    data: buildPaymentBootstrapFromSubmitOrder(res.data)
  }))
}

export function getOrderList(
  params?: {
    status?: OrderStatus
    pageNum?: number
    pageSize?: number
  },
  options?: { showError?: boolean }
) {
  const query = {
    status: params?.status,
    pageNum: params?.pageNum ?? 1,
    pageSize: params?.pageSize ?? 20
  }
  const showError = options?.showError ?? true
  return get<OrderPageRespVO>(buildApiPath('TRADE', '/orders'), query, { showError }).then((res): ResponseData<OrderPageModel> => ({
    ...res,
    data: convertToOrderPageModel(res.data)
  }))
}

export function getOrderDetail(orderNo: string) {
  return get<OrderRespVO>(buildApiPath('TRADE', `/orders/${encodeURIComponent(orderNo)}`)).then((res): ResponseData<OrderDetailModel> => ({
    ...res,
    data: convertToOrderDetail(res.data)
  }))
}

export function cancelOrder(orderNo: string, restoreCart = 0) {
  const encoded = encodeURIComponent(orderNo)
  return post<boolean>(`${buildApiPath('TRADE', `/orders/${encoded}/cancel`)}?restoreCart=${restoreCart}`)
}
