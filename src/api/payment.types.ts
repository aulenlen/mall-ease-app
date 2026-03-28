/**
 * 支付相关类型
 */

export const PAY_CHANNEL = {
  ALIPAY: 1,
  WECHAT: 2,
  MOCK: 9
} as const

export type PayChannel = (typeof PAY_CHANNEL)[keyof typeof PAY_CHANNEL]

export type PaymentStatus = 1 | 2 | 3 | 4

export const PAYMENT_STATUS = {
  PENDING: 1,
  SUCCESS: 2,
  CLOSED: 3,
  FAILED: 4
} as const

export const PAYMENT_STATUS_TEXT: Record<PaymentStatus, string> = {
  1: '待支付',
  2: '支付成功',
  3: '已关闭',
  4: '支付失败'
}

export interface PaymentCreateReqVO {
  orderNo: string
  payChannel: PayChannel
}

export interface PaymentRespVO {
  paymentNo?: string
  orderNo?: string
  payAmount?: number
  payChannel?: PayChannel
  status?: PaymentStatus
  expireTime?: string
  paidTime?: string
  createTime?: string
  payForm?: string
  amount?: number
}
