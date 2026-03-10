/**
 * 订单 API 类型定义
 * 对接后端 Trade 服务 /order/portal 接口
 */

/** 订单商品项 */
export interface OrderItemVO {
  id: number
  spuId: number
  skuId: number
  spuName: string
  skuPic: string
  /** SKU规格属性 */
  skuAttrs: string
  /** 下单时单价 */
  price: number
  quantity: number
  /** 小计金额 */
  subtotal: number
}

/** 订单确认页数据 */
export interface OrderConfirmVO {
  /** 幂等请求ID（提交订单时需带回） */
  requestId: string
  items: OrderItemVO[]
  /** 商品总金额 */
  totalAmount: number
  /** 运费 */
  freightAmount: number
  /** 优惠金额 */
  discountAmount: number
  /** 应付金额 */
  payAmount: number
}

/** 提交订单请求 */
export interface SubmitOrderCmd {
  /** 幂等请求ID（确认页返回，防重复提交） */
  requestId: string
  receiverName: string
  receiverPhone: string
  receiverProvince?: string
  receiverCity?: string
  receiverDistrict?: string
  receiverAddress: string
  remark?: string
}

/**
 * 订单状态
 * 1-待发货 2-待收货 3-已完成 4-已取消 5-待支付 6-已支付
 */
export type OrderStatus = 1 | 2 | 3 | 4 | 5 | 6

/** 订单状态枚举映射 */
export const ORDER_STATUS = {
  PENDING_SHIPMENT: 1,
  PENDING_RECEIPT: 2,
  COMPLETED: 3,
  CANCELLED: 4,
  PENDING_PAYMENT: 5,
  PAID: 6
} as const

/** 订单状态描述 */
export const ORDER_STATUS_TEXT: Record<OrderStatus, string> = {
  1: '待发货',
  2: '待收货',
  3: '已完成',
  4: '已取消',
  5: '待支付',
  6: '已支付'
}

/** 订单信息 */
export interface OrderVO {
  id: number
  orderNo: string
  userId: number
  receiverName: string
  receiverPhone: string
  receiverProvince?: string
  receiverCity?: string
  receiverDistrict?: string
  receiverAddress: string
  /** 商品总金额 */
  totalAmount: number
  /** 运费 */
  freightAmount: number
  /** 优惠金额 */
  discountAmount: number
  /** 应付金额 */
  payAmount: number
  status: OrderStatus
  statusDesc: string
  remark?: string
  createTime: string
  items: OrderItemVO[]
}

/** 订单分页数据 */
export interface PageOrderVO {
  pageNum: number
  pageSize: number
  totalPage: number
  total: number
  list: OrderVO[]
}
