import type { OrderTabKey } from '@/api/order.mapper'

export type PaymentSuccessTarget = 'detail' | 'list'

export interface PaymentSuccessPolicy {
  /**
   * 非 Overlay（独立支付页）支付成功后跳转目标
   */
  pageTarget: PaymentSuccessTarget
  /**
   * pageTarget=list 时使用的默认订单 Tab
   */
  pageListTab: OrderTabKey
  /**
   * Overlay（首页弹层）支付成功后跳转目标
   */
  overlayTarget: PaymentSuccessTarget
  /**
   * overlayTarget=list 时使用的默认订单 Tab
   */
  overlayListTab: OrderTabKey
}

/**
 * 支付成功后的统一跳转策略
 * 可按产品需求调整：
 * - pageTarget: detail | list
 * - overlayTarget: detail | list
 */
export const PAYMENT_SUCCESS_POLICY: PaymentSuccessPolicy = {
  pageTarget: 'detail',
  pageListTab: 'paid',
  overlayTarget: 'list',
  overlayListTab: 'paid'
}
