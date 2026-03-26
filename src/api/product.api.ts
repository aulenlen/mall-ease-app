import { get } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { ProductVO, SkuInfo } from './product.types'

export function getProductDetail(spuId: number) {
  return get<ProductVO>(buildApiPath('DETAIL', `/spu/${spuId}`))
}

interface SpecValueItem {
  attrId?: number | null
  attrName?: string
  attrValue?: string
}

const isColorSpecName = (name?: string) => {
  const value = String(name ?? '')
  return value.includes('颜色') || value.includes('材质') || value.toLowerCase().includes('color')
}

const isSizeSpecName = (name?: string) => {
  const value = String(name ?? '')
  return (
    value.includes('尺码') ||
    value.includes('尺寸') ||
    value.includes('规格') ||
    value.toLowerCase().includes('size')
  )
}

export function parseSkuAttrValues(attrValuesJson?: string): Record<string, string> {
  if (!attrValuesJson) return {}

  try {
    const parsed = JSON.parse(attrValuesJson)

    if (Array.isArray(parsed)) {
      const result: Record<string, string> = {}
      for (const item of parsed as SpecValueItem[]) {
        if (item.attrName && item.attrValue) {
          result[item.attrName] = item.attrValue
        }
      }
      return result
    }

    if (typeof parsed === 'object' && parsed !== null) {
      return parsed as Record<string, string>
    }
  } catch {
    // 静默兜底
  }

  return {}
}

export function extractSpecOptions(skuList: SkuInfo[]) {
  const specMap = new Map<string, Set<string>>()

  for (const sku of skuList) {
    if (!sku.basic?.enableStatus) continue

    const specs = parseSkuAttrValues(sku.basic.attrValues)
    for (const [specName, specValue] of Object.entries(specs)) {
      if (!specMap.has(specName)) {
        specMap.set(specName, new Set())
      }
      specMap.get(specName)?.add(specValue)
    }
  }

  return Array.from(specMap.entries()).map(([name, values]) => ({
    name,
    values: Array.from(values)
  }))
}

export function getSkuOptionGroups(skuList: SkuInfo[]) {
  const groups = extractSpecOptions(skuList)
  return {
    colorGroup: groups.find((group) => isColorSpecName(group.name)),
    sizeGroup: groups.find((group) => isSizeSpecName(group.name))
  }
}

export function findMatchingSku(skuList: SkuInfo[], selectedSpecs: Record<string, string>) {
  return skuList.find((sku) => {
    if (!sku.basic?.enableStatus) return false

    const skuSpecs = parseSkuAttrValues(sku.basic.attrValues)
    return Object.entries(selectedSpecs).every(([key, value]) => skuSpecs[key] === value)
  })
}

export function findSkuBySelection(
  skuList: SkuInfo[],
  selectedValues: { spec?: string; size?: string }
) {
  const { colorGroup, sizeGroup } = getSkuOptionGroups(skuList)
  const selected: Record<string, string> = {}

  const specValue = String(selectedValues.spec ?? '').trim()
  const sizeValue = String(selectedValues.size ?? '').trim()

  if (colorGroup?.name && specValue) selected[colorGroup.name] = specValue
  if (sizeGroup?.name && sizeValue) selected[sizeGroup.name] = sizeValue

  return findMatchingSku(skuList, selected)
}

export function getSkuDisplayPrice(sku?: SkuInfo) {
  const promotionPrice = Number(sku?.promotion?.price)
  if (Number.isFinite(promotionPrice) && promotionPrice >= 0) return promotionPrice

  const price = Number(sku?.price?.price)
  if (Number.isFinite(price) && price >= 0) return price

  return undefined
}

export function getSkuOriginalPrice(sku?: SkuInfo) {
  const price = Number(sku?.price?.originalPrice)
  if (Number.isFinite(price) && price >= 0) return price
  return undefined
}

export function getSkuStock(sku?: SkuInfo) {
  const candidates = [sku?.stock, sku?.basic?.stock, sku?.config?.stock]

  for (const candidate of candidates) {
    const stock = Number(candidate)
    if (Number.isFinite(stock) && stock >= 0) return Math.floor(stock)
  }

  return undefined
}
