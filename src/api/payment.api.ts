import { get, post } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { PaymentCmd, PaymentVO, PayChannel } from './payment.types'

const PAYMENT_BASE = buildApiPath('TRADE', '/payment/portal')

export function createPayment(data: PaymentCmd) {
  return post<PaymentVO>(`${PAYMENT_BASE}/create`, data)
}

export function payPayment(paymentNo: string, payChannel: PayChannel) {
  const no = encodeURIComponent(paymentNo)
  return post<PaymentVO>(`${PAYMENT_BASE}/pay?paymentNo=${no}&payChannel=${payChannel}`)
}

export function getPaymentStatus(orderNo: string) {
  return get<PaymentVO>(`${PAYMENT_BASE}/status`, { orderNo })
}

export function closePayment(orderNo: string) {
  const no = encodeURIComponent(orderNo)
  return post<void>(`${PAYMENT_BASE}/close?orderNo=${no}`)
}
