import { PAY_CHANNEL, PAYMENT_STATUS, PAYMENT_STATUS_TEXT, type PayChannel, type PaymentStatus, type PaymentVO } from '@/api/payment.types'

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

export function normalizePaymentNo(payment: Partial<PaymentVO> & Record<string, any>): string {
  const candidates = [
    payment?.paymentNo,
    payment?.payNo,
    payment?.payment_no,
    payment?.pay_no,
    payment?.paymentSn
  ]

  for (const value of candidates) {
    const v = String(value || '').trim()
    if (v) return v
  }
  return ''
}

export function normalizePaymentStatus(payment: Partial<PaymentVO> & Record<string, any>): PaymentStatus | undefined {
  const candidates = [payment?.status, payment?.paymentStatus, payment?.payStatus]
  for (const value of candidates) {
    const n = Number(value)
    if (n === PAYMENT_STATUS.PENDING || n === PAYMENT_STATUS.SUCCESS || n === PAYMENT_STATUS.CLOSED || n === PAYMENT_STATUS.FAILED) {
      return n
    }
  }
  return undefined
}

export function normalizePayForm(payment: Partial<PaymentVO> & Record<string, any>): string {
  const candidates = [payment?.payForm, payment?.pay_form, payment?.form]
  for (const value of candidates) {
    const v = String(value || '').trim()
    if (v) return v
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
