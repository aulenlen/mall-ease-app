import type { OrderConfirmVO, OrderItemVO, OrderStatus, OrderVO } from '@/api/order.types'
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

export interface OrderTabOption {
  key: OrderTabKey
  label: string
  status?: OrderStatus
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
  return getOrderTabs().find((t) => t.key === tab)?.status
}

export function tabToStatusList(tab: OrderTabKey): OrderStatus[] {
  const status = tabToStatus(tab)
  if (status !== undefined) return [status]

  return [5, 1, 2, 3, 4, 6]
}

export function normalizeOrderNo(order: Partial<OrderVO> & Record<string, any>): string {
  const candidates = [
    order?.orderNo,
    (order as any)?.orderSn,
    (order as any)?.order_no,
    (order as any)?.order_sn,
    (order as any)?.orderId,
    (order as any)?.order_id
  ]

  for (const value of candidates) {
    const v = String(value || '').trim()
    if (v) return v
  }
  return ''
}

const pad2 = (n: number) => String(n).padStart(2, '0')

export function formatDateTime(value: string): string {
  const raw = String(value || '').trim()
  if (!raw) return ''

  const t = Date.parse(raw)
  if (!Number.isFinite(t)) return raw

  const d = new Date(t)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
    d.getMinutes()
  )}`
}

export function formatMoney(value: number): string {
  const n = Number(value || 0)
  if (!Number.isFinite(n)) return '0.00'
  return n.toFixed(2)
}

export function formatSkuAttrs(skuAttrs?: string): string {
  const raw = String(skuAttrs || '').trim()
  if (!raw) return '默认规格'

  if (raw.startsWith('[')) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        const parts = parsed
          .map((it) => {
            const name = String(it?.attrName || '').trim()
            const value = String(it?.attrValue || '').trim()
            if (!name && !value) return ''
            if (!name) return value
            if (!value) return name
            return `${name}:${value}`
          })
          .filter(Boolean)
        return parts.length ? parts.join(' / ') : '默认规格'
      }
    } catch {
      // ignore
    }
  }

  if (raw.includes(';')) {
    return raw
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' / ')
  }

  return raw
}

export interface OrderConfirmItemModel extends OrderItemVO {
  meta: string
}

export interface OrderConfirmModel extends Omit<OrderConfirmVO, 'items'> {
  items: OrderConfirmItemModel[]
}

export function convertToOrderConfirmModel(confirm: OrderConfirmVO): OrderConfirmModel {
  return {
    ...confirm,
    items: (confirm.items || []).map((it) => ({
      ...it,
      meta: formatSkuAttrs(it.skuAttrs)
    }))
  }
}

export interface OrderCardItemModel {
  skuPic: string
  spuName: string
  meta: string
}

export interface OrderCardModel {
  orderNo: string
  createTimeText: string
  status: OrderStatus
  statusText: string
  payAmountText: string
  items: OrderCardItemModel[]
  canPay: boolean
  canCancel: boolean
  canTrack: boolean
}

export function convertToOrderCard(order: OrderVO): OrderCardModel {
  const orderNo = normalizeOrderNo(order as any)
  const status = order.status
  const statusText = String(order.statusDesc || ORDER_STATUS_TEXT[status] || '').trim()

  return {
    orderNo,
    createTimeText: formatDateTime(order.createTime),
    status,
    statusText,
    payAmountText: formatMoney(order.payAmount),
    items: (order.items || []).map((it) => ({
      skuPic: it.skuPic,
      spuName: it.spuName,
      meta: formatSkuAttrs(it.skuAttrs)
    })),
    canPay: status === 5,
    canCancel: status === 5,
    canTrack: status === 2
  }
}

export interface OrderDetailModel {
  orderNo: string
  createTimeText: string
  status: OrderStatus
  statusText: string
  receiverName: string
  receiverPhone: string
  receiverAddressText: string
  totalAmountText: string
  freightAmountText: string
  discountAmountText: string
  payAmountText: string
  items: Array<{
    skuPic: string
    spuName: string
    meta: string
    quantity: number
    subtotalText: string
  }>
  canPay: boolean
  canCancel: boolean
}

export function convertToOrderDetail(order: OrderVO): OrderDetailModel {
  const orderNo = normalizeOrderNo(order as any)
  const status = order.status
  const statusText = String(order.statusDesc || ORDER_STATUS_TEXT[status] || '').trim()
  const addressText = [order.receiverProvince, order.receiverCity, order.receiverDistrict, order.receiverAddress]
    .map((v) => String(v || '').trim())
    .filter(Boolean)
    .join(' ')

  return {
    orderNo,
    createTimeText: formatDateTime(order.createTime),
    status,
    statusText,
    receiverName: order.receiverName,
    receiverPhone: order.receiverPhone,
    receiverAddressText: addressText,
    totalAmountText: formatMoney(order.totalAmount),
    freightAmountText: formatMoney(order.freightAmount),
    discountAmountText: formatMoney(order.discountAmount),
    payAmountText: formatMoney(order.payAmount),
    items: (order.items || []).map((it: OrderItemVO) => ({
      skuPic: it.skuPic,
      spuName: it.spuName,
      meta: formatSkuAttrs(it.skuAttrs),
      quantity: it.quantity,
      subtotalText: formatMoney(it.subtotal)
    })),
    canPay: status === 5,
    canCancel: status === 5
  }
}
