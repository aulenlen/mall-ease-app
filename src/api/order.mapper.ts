import type { OrderConfirmRespVO, OrderItemRespVO, OrderPageRespVO, OrderRespVO, OrderStatus, OrderSubmitRespVO } from '@/api/order.types'
import { ORDER_STATUS_TEXT } from '@/api/order.types'

export type OrderTabKey =
  | 'all'
  | 'pending_payment'
  | 'pending_shipment'
  | 'pending_receipt'
  | 'completed'
  | 'cancelled'
  | 'paid'

export type OrderQuickEntryKey = 'unpaid' | 'processing' | 'shipped' | 'returns'

export interface OrderTabOption {
  key: OrderTabKey
  label: string
  status?: OrderStatus
}

export interface OrderConfirmItemModel extends OrderItemRespVO {
  meta: string
}

export interface OrderConfirmModel extends Omit<OrderConfirmRespVO, 'items'> {
  items: OrderConfirmItemModel[]
}

export interface OrderCardItemModel {
  skuPic: string
  spuName: string
  meta: string
  quantity: number
  subtotalText: string
}

export interface OrderCardModel {
  orderNo: string
  createTimeText: string
  status: OrderStatus
  statusText: string
  statusCountdownText: string
  payAmount: number
  payAmountText: string
  payExpireTime?: string
  totalQuantity: number
  totalQuantityText: string
  displayMode: 'single' | 'multiple'
  singleItem?: OrderCardItemModel
  previewImages: string[]
  canPay: boolean
  canCancel: boolean
  canTrack: boolean
}

export interface OrderDetailModel {
  orderNo: string
  createTimeText: string
  status: OrderStatus
  statusText: string
  summaryStatusText: string
  payAmount: number
  payExpireTime?: string
  serverTime?: string
  receiverName: string
  receiverPhone: string
  receiverAddressText: string
  totalAmountText: string
  freightAmountText: string
  discountAmountText: string
  payAmountText: string
  totalQuantity: number
  totalQuantityText: string
  items: OrderCardItemModel[]
  canPay: boolean
  canCancel: boolean
}

export interface PaymentPageBootstrap {
  orderNo: string
  payAmount: number
  orderStatus: OrderStatus
  payExpireTime?: string
  serverTime?: string
}

export interface OrderPageModel {
  pageNum: number
  pageSize: number
  totalPage: number
  total: number
  list: OrderCardModel[]
  serverTime?: string
}

const pad2 = (value: number) => String(value).padStart(2, '0')

export function quickEntryToOrderTab(key: string): OrderTabKey {
  switch (key) {
    case 'unpaid':
      return 'pending_payment'
    case 'processing':
      return 'pending_shipment'
    case 'shipped':
      return 'pending_receipt'
    default:
      return 'all'
  }
}

export function getOrderTabs(): OrderTabOption[] {
  return [
    { key: 'all', label: '全部' },
    { key: 'pending_payment', label: '待支付', status: 5 },
    { key: 'pending_shipment', label: '待发货', status: 1 },
    { key: 'pending_receipt', label: '待收货', status: 2 },
    { key: 'completed', label: '已完成', status: 3 },
    { key: 'cancelled', label: '已取消', status: 4 },
    { key: 'paid', label: '已支付', status: 6 }
  ]
}

export function isOrderTabKey(value: string): value is OrderTabKey {
  return (
    value === 'all' ||
    value === 'pending_payment' ||
    value === 'pending_shipment' ||
    value === 'pending_receipt' ||
    value === 'completed' ||
    value === 'cancelled' ||
    value === 'paid'
  )
}

export function tabToStatus(tab: OrderTabKey): OrderStatus | undefined {
  return getOrderTabs().find((item) => item.key === tab)?.status
}

export function normalizeOrderNo(order: Partial<OrderRespVO> & Record<string, any>): string {
  const candidates = [
    order?.orderNo,
    (order as any)?.orderSn,
    (order as any)?.order_no,
    (order as any)?.order_sn,
    (order as any)?.orderId,
    (order as any)?.order_id
  ]

  for (const value of candidates) {
    const normalized = String(value || '').trim()
    if (normalized) return normalized
  }
  return ''
}

export function formatDateTime(value: string): string {
  const raw = String(value || '').trim()
  if (!raw) return ''

  const timestamp = Date.parse(raw)
  if (!Number.isFinite(timestamp)) return raw

  const date = new Date(timestamp)
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(
    date.getMinutes()
  )}`
}

export function formatMoney(value: number): string {
  const normalized = Number(value || 0)
  if (!Number.isFinite(normalized)) return '0.00'
  return normalized.toFixed(2)
}

export function formatSkuAttrs(skuAttrs?: string): string {
  const raw = String(skuAttrs || '').trim()
  if (!raw) return '默认规格'

  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        const parts = parsed
          .map((item) => {
            const name = String(item?.attrName || '').trim()
            const value = String(item?.attrValue || '').trim()
            if (!name && !value) return ''
            if (!name) return value
            if (!value) return name
            return `${name}：${value}`
          })
          .filter(Boolean)
        return parts.length ? parts.join(' / ') : '默认规格'
      }
    } catch {
      return raw
    }
  }

  if (raw.includes(';')) {
    return raw
      .split(';')
      .map((segment) => segment.trim())
      .filter(Boolean)
      .join(' / ')
  }

  return raw
}

export function resolveServerOffsetMs(serverTime?: string, clientNowMs = Date.now()): number {
  const serverMs = Date.parse(String(serverTime || '').trim())
  if (!Number.isFinite(serverMs)) return 0
  return serverMs - clientNowMs
}

export function getOrderCountdownSeconds(payExpireTime?: string, serverOffsetMs = 0, nowMs = Date.now()): number {
  const expireMs = Date.parse(String(payExpireTime || '').trim())
  if (!Number.isFinite(expireMs)) return 0
  return Math.max(0, Math.floor((expireMs - (nowMs + serverOffsetMs)) / 1000))
}

export function formatOrderCountdown(payExpireTime?: string, serverOffsetMs = 0, nowMs = Date.now()): string {
  const seconds = getOrderCountdownSeconds(payExpireTime, serverOffsetMs, nowMs)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainSeconds = seconds % 60
  if (hours > 0) return `${pad2(hours)}:${pad2(minutes)}:${pad2(remainSeconds)}`
  return `${pad2(minutes)}:${pad2(remainSeconds)}`
}

export function convertToOrderConfirmModel(confirm: OrderConfirmRespVO): OrderConfirmModel {
  return {
    ...confirm,
    items: (confirm.items || []).map((item) => ({
      ...item,
      meta: formatSkuAttrs(item.skuAttrs)
    }))
  }
}

function resolveOrderItems(order: OrderRespVO): OrderCardItemModel[] {
  return (order.items || []).map((item) => ({
    skuPic: item.skuPic,
    spuName: item.spuName,
    meta: formatSkuAttrs(item.skuAttrs),
    quantity: Number(item.quantity || 0),
    subtotalText: formatMoney(item.subtotal)
  }))
}

function resolveTotalQuantity(order: OrderRespVO, items: OrderCardItemModel[]): number {
  const apiQuantity = Number(order.totalQuantity)
  if (Number.isFinite(apiQuantity) && apiQuantity > 0) return apiQuantity

  const quantityFromItems = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
  if (quantityFromItems > 0) return quantityFromItems
  return items.length
}

export function convertToOrderCard(order: OrderRespVO): OrderCardModel {
  const orderNo = normalizeOrderNo(order as Record<string, any>)
  const status = order.status
  const statusText = String(order.statusDesc || ORDER_STATUS_TEXT[status] || '').trim()
  const items = resolveOrderItems(order)
  const totalQuantity = resolveTotalQuantity(order, items)
  const displayMode = items.length <= 1 ? 'single' : 'multiple'

  return {
    orderNo,
    createTimeText: formatDateTime(order.createTime),
    status,
    statusText,
    statusCountdownText: status === 5 ? '等待付款' : statusText,
    payAmount: Number(order.payAmount || 0),
    payAmountText: formatMoney(order.payAmount),
    payExpireTime: String(order.payExpireTime || '').trim() || undefined,
    totalQuantity,
    totalQuantityText: `共 ${totalQuantity} 件`,
    displayMode,
    singleItem: displayMode === 'single' ? items[0] : undefined,
    previewImages: items.slice(0, 2).map((item) => item.skuPic),
    canPay: status === 5,
    canCancel: status === 5,
    canTrack: status === 2
  }
}

export function convertToOrderDetail(order: OrderRespVO): OrderDetailModel {
  const orderNo = normalizeOrderNo(order as Record<string, any>)
  const status = order.status
  const statusText = String(order.statusDesc || ORDER_STATUS_TEXT[status] || '').trim()
  const items = resolveOrderItems(order)
  const totalQuantity = resolveTotalQuantity(order, items)
  const addressText = [order.receiverProvince, order.receiverCity, order.receiverDistrict, order.receiverAddress]
    .map((value) => String(value || '').trim())
    .filter(Boolean)
    .join(' ')

  return {
    orderNo,
    createTimeText: formatDateTime(order.createTime),
    status,
    statusText,
    summaryStatusText: status === 5 ? '等待付款' : statusText,
    payAmount: Number(order.payAmount || 0),
    payExpireTime: String(order.payExpireTime || '').trim() || undefined,
    serverTime: String(order.serverTime || '').trim() || undefined,
    receiverName: order.receiverName,
    receiverPhone: order.receiverPhone,
    receiverAddressText: addressText,
    totalAmountText: formatMoney(order.totalAmount),
    freightAmountText: formatMoney(order.freightAmount),
    discountAmountText: formatMoney(order.discountAmount),
    payAmountText: formatMoney(order.payAmount),
    totalQuantity,
    totalQuantityText: `共 ${totalQuantity} 件`,
    items,
    canPay: status === 5,
    canCancel: status === 5
  }
}

export function convertToOrderPageModel(page: OrderPageRespVO): OrderPageModel {
  return {
    pageNum: Number(page.pageNum || 1),
    pageSize: Number(page.pageSize || 20),
    totalPage: Number(page.totalPage || 0),
    total: Number(page.total || 0),
    serverTime: String(page.serverTime || '').trim() || undefined,
    list: (page.list || []).map(convertToOrderCard)
  }
}

function normalizePaymentBootstrap(source: {
  orderNo: string
  payAmount: number | string
  orderStatus: OrderStatus
  payExpireTime?: string
  serverTime?: string
}): PaymentPageBootstrap {
  return {
    orderNo: String(source.orderNo || '').trim(),
    payAmount: Number(source.payAmount || 0),
    orderStatus: source.orderStatus,
    payExpireTime: String(source.payExpireTime || '').trim() || undefined,
    serverTime: String(source.serverTime || '').trim() || undefined
  }
}

export function buildPaymentBootstrapFromOrderCard(order: Pick<OrderCardModel, 'orderNo' | 'payAmount' | 'status' | 'payExpireTime'>, serverTime?: string): PaymentPageBootstrap {
  return normalizePaymentBootstrap({
    orderNo: order.orderNo,
    payAmount: order.payAmount,
    orderStatus: order.status,
    payExpireTime: order.payExpireTime,
    serverTime
  })
}

export function buildPaymentBootstrapFromOrderDetail(order: Pick<OrderDetailModel, 'orderNo' | 'payAmount' | 'status' | 'payExpireTime' | 'serverTime'>): PaymentPageBootstrap {
  return normalizePaymentBootstrap({
    orderNo: order.orderNo,
    payAmount: order.payAmount,
    orderStatus: order.status,
    payExpireTime: order.payExpireTime,
    serverTime: order.serverTime
  })
}

export function buildPaymentBootstrapFromSubmitOrder(order: OrderSubmitRespVO): PaymentPageBootstrap {
  return normalizePaymentBootstrap({
    orderNo: order.orderNo,
    payAmount: order.payAmount,
    orderStatus: order.orderStatus,
    payExpireTime: order.payExpireTime,
    serverTime: order.serverTime
  })
}
