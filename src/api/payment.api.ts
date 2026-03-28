import { get, post } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { PaymentCreateReqVO, PaymentRespVO, PayChannel } from './payment.types'

const PAYMENT_BASE = buildApiPath('TRADE', '/payments')

export function createPayment(data: PaymentCreateReqVO) {
  return post<PaymentRespVO>(PAYMENT_BASE, data)
}

export function payPayment(paymentNo: string, payChannel: PayChannel) {
  const no = encodeURIComponent(paymentNo)
  return post<PaymentRespVO>(`${PAYMENT_BASE}/${no}/pay?payChannel=${payChannel}`)
}

export function getPaymentStatus(orderNo: string) {
  return get<PaymentRespVO>(`${PAYMENT_BASE}/orders/${encodeURIComponent(orderNo)}/status`)
}

export function closePayment(orderNo: string) {
  const no = encodeURIComponent(orderNo)
  return post<void>(`${PAYMENT_BASE}/orders/${no}/close`)
}
