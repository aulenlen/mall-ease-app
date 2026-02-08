/**
 * 支付 API 类型定义
 * 对接后端 Trade 服务 /payment/portal 接口
 */

export const PAY_CHANNEL = {
  ALIPAY: 1,
  WECHAT: 2,
  MOCK: 9
} as const

export type PayChannel = (typeof PAY_CHANNEL)[keyof typeof PAY_CHANNEL]

/**
 * 支付状态
 * 1-待支付 2-支付成功 3-已关闭 4-支付失败
 */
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

/** 创建支付单请求 */
export interface PaymentCmd {
  orderNo: string
  payChannel: PayChannel
}

/** 支付信息 */
export interface PaymentVO {
  id?: number
  paymentNo?: string
  orderNo?: string
  userId?: number
  payChannel?: PayChannel
  status?: PaymentStatus
  payAmount?: number
  amount?: number
  createTime?: string
  payTime?: string
}
