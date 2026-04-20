import type {
  FlashPortalDetailRespVO,
  FlashOrderConfirmRespVO,
  FlashPortalProductRespVO,
  FlashPortalSelectorRespVO,
  FlashPortalSessionRespVO,
  FlashPortalSessionsRespVO,
  FlashPortalSkuSelectedRespVO,
  FlashSkuViewInfo
} from './flash.types'
import type { FlashProductRespVO } from './home.types'
import type { ProductDetail, ProductDetailRespVO, ProductSelectorModel, ProductSelectorRespVO, ProductSkuSelectedModel, ProductSkuSelectedRespVO } from './product.types'
import { convertToProductDetail, convertToProductSelector, convertToProductSkuSelected } from './product.mapper'
import { convertToOrderConfirmModel, type OrderConfirmModel } from './order.mapper'
import type { OrderConfirmRespVO } from './order.types'

export type FlashSessionStatus = 0 | 1 | 2

export interface FlashSessionModel {
  id: number
  name: string
  startTime: string
  endTime: string
  timeStatus: FlashSessionStatus
}

export interface FlashSessionsModel {
  serverTime: number
  sessions: FlashSessionModel[]
}

export interface FlashProductModel {
  id: number
  flashSessionId: number
  spuId: number
  spuName: string
  spuPic: string
  skuId: number
  skuPic: string
  coverPic: string
  attrValues: string
  attrSummary: string
  specText: string
  sizeText: string
  compareAtPrice: number
  flashPrice: number
  flashStock: number
  flashLimit: number
  discountPercent: number
}

type ParsedAttrValues = {
  specText: string
  sizeText: string
  attrSummary: string
}

const toSafeNumber = (value: unknown, fallback = 0) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : fallback
}

const toSafeTime = (value?: string) => {
  const time = new Date(String(value || '')).getTime()
  return Number.isFinite(time) ? time : 0
}

const parseFlashAttrValues = (value?: string): ParsedAttrValues => {
  const raw = String(value || '').trim()
  if (!raw) {
    return { specText: '', sizeText: '', attrSummary: '' }
  }

  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      let specText = ''
      let sizeText = ''
      const parts: string[] = []

      for (const item of parsed) {
        const attrName = String(item?.attrName ?? '').trim()
        const attrValue = String(item?.attrValue ?? '').trim()
        if (!attrName || !attrValue) continue

        parts.push(`${attrName}: ${attrValue}`)
        if (!specText && /颜色|色|color/i.test(attrName)) specText = attrValue
        if (!sizeText && /尺寸|尺码|规格|size/i.test(attrName)) sizeText = attrValue
      }

      return {
        specText,
        sizeText,
        attrSummary: parts.join(' / ')
      }
    }
  } catch {
    // ignore
  }

  const normalized = raw
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean)

  let specText = ''
  let sizeText = ''
  const parts = normalized.map((item) => {
    const [attrNameRaw, attrValueRaw] = item.split(':')
    const attrName = String(attrNameRaw || '').trim()
    const attrValue = String(attrValueRaw || '').trim()
    if (!specText && /颜色|色|color/i.test(attrName)) specText = attrValue
    if (!sizeText && /尺寸|尺码|规格|size/i.test(attrName)) sizeText = attrValue
    return attrName && attrValue ? `${attrName}: ${attrValue}` : item
  })

  return {
    specText,
    sizeText,
    attrSummary: parts.join(' / ')
  }
}

export function resolveFlashSessionStatus(
  session: Pick<FlashSessionModel, 'startTime' | 'endTime' | 'timeStatus'>,
  now: number
): FlashSessionStatus {
  const startTime = toSafeTime(session.startTime)
  const endTime = toSafeTime(session.endTime)

  if (startTime > 0 && now < startTime) return 0
  if (endTime > 0 && now >= endTime) return 2
  if (startTime > 0 && endTime > 0) return 1
  return session.timeStatus
}

export function pickDefaultFlashSessionId(sessions: FlashSessionModel[], now: number): number {
  if (!sessions.length) return 0

  const sorted = [...sessions].sort((a, b) => toSafeTime(a.startTime) - toSafeTime(b.startTime))
  const active = sorted.find((item) => resolveFlashSessionStatus(item, now) === 1)
  if (active) return active.id

  const upcoming = sorted.find((item) => resolveFlashSessionStatus(item, now) === 0)
  if (upcoming) return upcoming.id

  return sorted[sorted.length - 1]?.id || 0
}

export function toFlashSessionModel(item?: FlashPortalSessionRespVO | null): FlashSessionModel {
  return {
    id: toSafeNumber(item?.id),
    name: String(item?.name || ''),
    startTime: String(item?.startTime || ''),
    endTime: String(item?.endTime || ''),
    timeStatus: [0, 1, 2].includes(Number(item?.timeStatus)) ? (Number(item?.timeStatus) as FlashSessionStatus) : 0
  }
}

export function createEmptyFlashSessionsModel(): FlashSessionsModel {
  return {
    serverTime: 0,
    sessions: []
  }
}

export function toFlashSessionsModel(data?: FlashPortalSessionsRespVO | null): FlashSessionsModel {
  if (!data) return createEmptyFlashSessionsModel()

  return {
    serverTime: toSafeNumber(data.serverTime),
    sessions: (data.sessions || []).map(toFlashSessionModel).sort((a, b) => toSafeTime(a.startTime) - toSafeTime(b.startTime))
  }
}

export function toFlashProductModel(item?: FlashPortalProductRespVO | null): FlashProductModel {
  const compareAtPrice = toSafeNumber(item?.compareAtPrice)
  const flashPrice = toSafeNumber(item?.flashPrice)
  const { specText, sizeText, attrSummary } = parseFlashAttrValues(item?.attrValues)
  const discountPercent =
    compareAtPrice > 0 ? Math.max(0, Math.round(((compareAtPrice - flashPrice) / compareAtPrice) * 100)) : 0

  return {
    id: toSafeNumber(item?.id),
    flashSessionId: toSafeNumber(item?.flashSessionId),
    spuId: toSafeNumber(item?.spuId),
    spuName: String(item?.spuName || ''),
    spuPic: String(item?.spuPic || ''),
    skuId: toSafeNumber(item?.skuId),
    skuPic: String(item?.skuPic || ''),
    coverPic: String(item?.skuPic || item?.spuPic || ''),
    attrValues: String(item?.attrValues || ''),
    attrSummary,
    specText,
    sizeText,
    compareAtPrice,
    flashPrice,
    flashStock: Math.max(0, Math.floor(toSafeNumber(item?.flashStock))),
    flashLimit: Math.max(0, Math.floor(toSafeNumber(item?.flashLimit))),
    discountPercent
  }
}

export function toFlashProductModelFromHome(sessionId: number, item?: FlashProductRespVO | null): FlashProductModel {
  const compareAtPrice = toSafeNumber(item?.compareAtPrice)
  const flashPrice = toSafeNumber(item?.flashPrice)
  const discountPercent =
    compareAtPrice > 0 ? Math.max(0, Math.round(((compareAtPrice - flashPrice) / compareAtPrice) * 100)) : 0

  return {
    id: toSafeNumber(item?.id),
    flashSessionId: Math.max(0, Math.floor(toSafeNumber(sessionId))),
    spuId: toSafeNumber(item?.spuId),
    spuName: String(item?.spuName || ''),
    spuPic: String(item?.spuPic || ''),
    skuId: 0,
    skuPic: '',
    coverPic: String(item?.spuPic || ''),
    attrValues: '',
    attrSummary: '',
    specText: '',
    sizeText: '',
    compareAtPrice,
    flashPrice,
    flashStock: 1,
    flashLimit: 0,
    discountPercent: Math.max(0, Number(item?.discountPercent ?? discountPercent))
  }
}

const normalizeFlashSkuItems = (items?: FlashSkuViewInfo[]) =>
  (items || []).map((item) => ({
    skuId: toSafeNumber(item?.sku?.id),
    specValues: item?.specValues || [],
    stock: item?.stock
  }))

const adaptFlashDetailToProductResp = (vo?: FlashPortalDetailRespVO | null): ProductDetailRespVO => ({
  id: toSafeNumber(vo?.spu?.id),
  name: String(vo?.spu?.name || ''),
  spu: vo?.spu,
  spuDetail: vo?.spuDetail,
  sale: vo?.sale,
  brand: vo?.brand,
  category: vo?.category,
  params: vo?.params || [],
  selection: vo?.selection,
  currentSku: vo?.currentSku?.sku
})

const adaptFlashSelectorToProductResp = (vo?: FlashPortalSelectorRespVO | null): ProductSelectorRespVO => ({
  spuId: toSafeNumber(vo?.spuId),
  selection: vo?.selection,
  specGroups: vo?.specGroups || [],
  skuList: normalizeFlashSkuItems(vo?.skuList)
})

const adaptFlashSkuSelectedToProductResp = (vo?: FlashPortalSkuSelectedRespVO | null): ProductSkuSelectedRespVO => ({
  sku: vo?.sku,
  specValues: vo?.specValues || [],
  stock: vo?.stock
})

export function convertToFlashProductDetail(vo?: FlashPortalDetailRespVO | null): ProductDetail {
  const detail = convertToProductDetail(adaptFlashDetailToProductResp(vo))
  const hasSelector = Boolean((vo?.specGroups || []).length || (vo?.skuList || []).length || detail.defaultSpecValues?.length)

  return {
    ...detail,
    hasSkuSelector: hasSelector
  }
}

export function convertToFlashProductSelector(vo?: FlashPortalSelectorRespVO | null): ProductSelectorModel {
  return convertToProductSelector(adaptFlashSelectorToProductResp(vo))
}

export function convertToFlashSkuSelected(vo?: FlashPortalSkuSelectedRespVO | null): ProductSkuSelectedModel {
  return convertToProductSkuSelected(adaptFlashSkuSelectedToProductResp(vo))
}

const adaptFlashConfirmToOrderResp = (vo?: FlashOrderConfirmRespVO | null): OrderConfirmRespVO => ({
  requestId: String(vo?.requestId || ''),
  items: vo?.item
    ? [
        {
          id: toSafeNumber(vo?.flashProductId),
          spuId: toSafeNumber(vo.item.spuId),
          skuId: toSafeNumber(vo.item.skuId),
          spuName: String(vo.item.spuName || ''),
          skuPic: String(vo.item.skuPic || ''),
          skuAttrs: String(vo.item.skuAttrs || ''),
          price: toSafeNumber(vo.item.price),
          quantity: Math.max(1, Math.floor(toSafeNumber(vo.item.quantity, 1))),
          subtotal: toSafeNumber(vo.item.subtotal)
        }
      ]
    : [],
  totalAmount: toSafeNumber(vo?.totalAmount),
  freightAmount: toSafeNumber(vo?.freightAmount),
  discountAmount: toSafeNumber(vo?.discountAmount),
  payAmount: toSafeNumber(vo?.payAmount)
})

export function convertToFlashOrderConfirm(vo?: FlashOrderConfirmRespVO | null): OrderConfirmModel {
  return convertToOrderConfirmModel(adaptFlashConfirmToOrderResp(vo))
}
