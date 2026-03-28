import { PAY_CHANNEL, PAYMENT_STATUS, PAYMENT_STATUS_TEXT, type PayChannel, type PaymentStatus, type PaymentRespVO } from '@/api/payment.types'

export type PaymentChannelKey = 'alipay' | 'wechat' | 'mock'

export interface PaymentChannelOption {
  key: PaymentChannelKey
  code: PayChannel
  label: string
  enabled: boolean
}

export function getPaymentChannelOptions(): PaymentChannelOption[] {
  return [
    { key: 'alipay', code: PAY_CHANNEL.ALIPAY, label: '支付宝', enabled: true },
    { key: 'wechat', code: PAY_CHANNEL.WECHAT, label: '微信支付', enabled: false },
    { key: 'mock', code: PAY_CHANNEL.MOCK, label: '模拟支付', enabled: true }
  ]
}

export function normalizePaymentNo(payment: Partial<PaymentRespVO> & Record<string, any>): string {
  const candidates = [payment?.paymentNo, payment?.payNo, payment?.payment_no, payment?.pay_no, payment?.paymentSn]
  for (const value of candidates) {
    const normalized = String(value || '').trim()
    if (normalized) return normalized
  }
  return ''
}

export function normalizePaymentStatus(payment: Partial<PaymentRespVO> & Record<string, any>): PaymentStatus | undefined {
  const candidates = [payment?.status, payment?.paymentStatus, payment?.payStatus]
  for (const value of candidates) {
    const normalized = Number(value)
    if (
      normalized === PAYMENT_STATUS.PENDING ||
      normalized === PAYMENT_STATUS.SUCCESS ||
      normalized === PAYMENT_STATUS.CLOSED ||
      normalized === PAYMENT_STATUS.FAILED
    ) {
      return normalized
    }
  }
  return undefined
}

export function normalizePayForm(payment: Partial<PaymentRespVO> & Record<string, any>): string {
  const candidates = [payment?.payForm, payment?.pay_form, payment?.form]
  for (const value of candidates) {
    const normalized = String(value || '').trim()
    if (normalized) return normalized
  }
  return ''
}

export function getPaymentStatusText(status?: PaymentStatus): string {
  if (!status) return ''
  return PAYMENT_STATUS_TEXT[status] || ''
}

export function isPaymentSuccess(status?: PaymentStatus): boolean {
  return status === PAYMENT_STATUS.SUCCESS
}
