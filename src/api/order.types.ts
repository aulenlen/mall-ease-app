export interface OrderItemVO {
  id: number
  spuId: number
  skuId: number
  spuName: string
  skuPic: string
  skuAttrs: string
  price: number
  quantity: number
  subtotal: number
}

export interface OrderConfirmVO {
  requestId: string
  items: OrderItemVO[]
  totalAmount: number
  freightAmount: number
  discountAmount: number
  payAmount: number
}

export interface SubmitOrderCmd {
  requestId: string
  receiverName: string
  receiverPhone: string
  receiverProvince?: string
  receiverCity?: string
  receiverDistrict?: string
  receiverAddress: string
  remark?: string
}

export type OrderStatus = 1 | 2 | 3 | 4 | 5 | 6

export interface SubmitOrderVO {
  orderNo: string
  payAmount: number
  payExpireTime: string
  orderStatus: OrderStatus
  serverTime: string
}

export interface PaymentPageBootstrap {
  orderNo: string
  payAmount: number
  orderStatus: OrderStatus
  payExpireTime?: string
  serverTime?: string
}

export const PAYMENT_BOOTSTRAP_STORAGE_KEY = 'mall-ease:payment-bootstrap'

export const ORDER_STATUS = {
  PENDING_SHIPMENT: 1,
  PENDING_RECEIPT: 2,
  COMPLETED: 3,
  CANCELLED: 4,
  PENDING_PAYMENT: 5,
  PAID: 6
} as const

export const ORDER_STATUS_TEXT: Record<OrderStatus, string> = {
  1: '待发货',
  2: '待收货',
  3: '已完成',
  4: '已取消',
  5: '待支付',
  6: '已支付'
}

export interface OrderVO {
  id: number
  orderNo: string
  userId?: number | null
  receiverName: string
  receiverPhone: string
  receiverProvince?: string
  receiverCity?: string
  receiverDistrict?: string
  receiverAddress: string
  totalAmount: number
  freightAmount: number
  discountAmount: number
  payAmount: number
  payExpireTime?: string
  status: OrderStatus
  statusDesc: string
  remark?: string | null
  createTime: string
  totalQuantity?: number
  serverTime?: string
  items: OrderItemVO[]
}

export interface PageOrderVO {
  pageNum: number
  pageSize: number
  totalPage: number
  total: number
  list: OrderVO[]
  serverTime?: string
}
