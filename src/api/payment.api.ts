/**
 * 支付 API
 * 对接后端 Trade 服务 /payment/portal 接口
 */
import { get, post } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { PaymentCmd, PaymentVO, PayChannel } from './payment.types'

const PAYMENT_BASE = buildApiPath('TRADE', '/payment/portal')

/**
 * 创建支付单
 * POST /payment/portal/create
 */
export function createPayment(data: PaymentCmd) {
  return post<PaymentVO>(`${PAYMENT_BASE}/create`, data)
}

/**
 * 执行支付
 * POST /payment/portal/pay?paymentNo=xxx&payChannel=9
 */
export function payPayment(paymentNo: string, payChannel: PayChannel) {
  const no = encodeURIComponent(paymentNo)
  return post<PaymentVO>(`${PAYMENT_BASE}/pay?paymentNo=${no}&payChannel=${payChannel}`)
}

/**
 * 查询支付状态
 * GET /payment/portal/status?orderNo=xxx
 */
export function getPaymentStatus(orderNo: string) {
  return get<PaymentVO>(`${PAYMENT_BASE}/status`, { orderNo })
}

/**
 * 关闭支付单
 * POST /payment/portal/close?orderNo=xxx
 */
export function closePayment(orderNo: string) {
  const no = encodeURIComponent(orderNo)
  return post<void>(`${PAYMENT_BASE}/close?orderNo=${no}`)
}
