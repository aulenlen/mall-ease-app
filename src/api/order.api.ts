/**
 * 订单 API
 * 对接后端 Trade 服务 /order/portal 接口
 */
import { get, post } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { OrderConfirmVO, OrderVO, SubmitOrderCmd, OrderStatus, PageOrderVO } from './order.types'

/**
 * 订单确认页
 * GET /order/portal/confirm?cartItemIds=1,2,3
 */
export function getOrderConfirm(cartItemIds: number[]) {
  return get<OrderConfirmVO>(buildApiPath('TRADE', '/order/portal/confirm'), { cartItemIds })
}

/**
 * 提交订单
 * POST /order/portal/submit
 * @returns 订单编号
 */
export function submitOrder(data: SubmitOrderCmd) {
  return post<string>(buildApiPath('TRADE', '/order/portal/submit'), data)
}

/**
 * 我的订单列表
 * GET /order/portal/list?status=1&pageNum=1&pageSize=10
 */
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

/**
 * 订单详情
 * GET /order/portal/detail?orderNo=xxx
 */
export function getOrderDetail(orderNo: string) {
  // 兼容后端参数命名差异：orderNo / orderSn
  return get<OrderVO>(buildApiPath('TRADE', '/order/portal/detail'), { orderNo, orderSn: orderNo })
}

/**
 * 取消订单
 * POST /order/portal/cancel?orderNo=xxx
 */
export function cancelOrder(orderNo: string) {
  const encoded = encodeURIComponent(orderNo)
  // 兼容后端参数命名差异：orderNo / orderSn
  return post<boolean>(`${buildApiPath('TRADE', '/order/portal/cancel')}?orderNo=${encoded}&orderSn=${encoded}`)
}
