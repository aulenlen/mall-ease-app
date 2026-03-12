import { get, post } from '@/utils/request'
import { buildApiPath } from './api-config'
import type {
  OrderConfirmVO,
  OrderStatus,
  OrderVO,
  PageOrderVO,
  SubmitOrderCmd,
  SubmitOrderVO
} from './order.types'

export function getOrderConfirm() {
  return get<OrderConfirmVO>(buildApiPath('TRADE', '/order/portal/confirm'))
}

export function submitOrder(data: SubmitOrderCmd) {
  return post<SubmitOrderVO>(buildApiPath('TRADE', '/order/portal/submit'), data)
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
  return get<PageOrderVO>(buildApiPath('TRADE', '/order/portal/list'), query, { showError })
}

export function getOrderDetail(orderNo: string) {
  return get<OrderVO>(buildApiPath('TRADE', '/order/portal/detail'), { orderNo, orderSn: orderNo })
}

export function cancelOrder(orderNo: string, restoreCart = 0) {
  const encoded = encodeURIComponent(orderNo)
  return post<boolean>(
    `${buildApiPath('TRADE', '/order/portal/cancel')}?orderNo=${encoded}&orderSn=${encoded}&restoreCart=${restoreCart}`
  )
}
