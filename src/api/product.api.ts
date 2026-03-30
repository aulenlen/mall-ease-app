import { get } from '@/utils/request'
import { buildApiPath } from './api-config'
import type {
  AttrValueInfo,
  ProductDetailRespVO,
  ProductSelectorRespVO,
  ProductSelectorSkuItem,
  ProductSkuInfo,
  ProductSkuSelectedRespVO,
  ProductSpecGroupInfo,
  ProductStockInfo,
  SpecOptionGroup
} from './product.types'

export function getProductDetail(spuId: number) {
  return get<ProductDetailRespVO>(buildApiPath('DETAIL', `/products/${spuId}`))
}

export function getProductSelector(spuId: number) {
  return get<ProductSelectorRespVO>(buildApiPath('DETAIL', `/products/${spuId}/selector`))
}

export function getProductSkuSelected(spuId: number, skuId: number) {
  return get<ProductSkuSelectedRespVO>(buildApiPath('DETAIL', `/products/${spuId}/sku-selected`), { skuId })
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

export function buildSpecValueMap(specValues?: AttrValueInfo[]): Record<string, string> {
  const result: Record<string, string> = {}

  for (const item of specValues || []) {
    const name = String(item?.attrName ?? '').trim()
    const value = String(item?.attrValue ?? '').trim()
    if (!name || !value) continue
    result[name] = value
  }

  return result
}

export function extractSpecOptions(
  skuList: ProductSelectorSkuItem[],
  specGroups?: ProductSpecGroupInfo[]
): SpecOptionGroup[] {
  const groupNames = (specGroups || [])
    .slice()
    .sort((a, b) => Number(a?.sort ?? 0) - Number(b?.sort ?? 0))
    .map((group) => String(group?.attrName ?? '').trim())
    .filter(Boolean)

  const specMap = new Map<string, Set<string>>()

  for (const name of groupNames) {
    specMap.set(name, new Set())
  }

  for (const sku of skuList) {
    for (const item of sku.specValues || []) {
      const name = String(item?.attrName ?? '').trim()
      const value = String(item?.attrValue ?? '').trim()
      if (!name || !value) continue

      if (!specMap.has(name)) {
        specMap.set(name, new Set())
      }
      specMap.get(name)?.add(value)
    }
  }

  return Array.from(specMap.entries()).map(([name, values]) => ({
    name,
    values: Array.from(values)
  }))
}

export function getSkuOptionGroups(groups: SpecOptionGroup[]) {
  return {
    colorGroup: groups.find((group) => isColorSpecName(group.name)),
    sizeGroup: groups.find((group) => isSizeSpecName(group.name))
  }
}

export function doesSkuMatchSelectedSpecs(
  sku: ProductSelectorSkuItem | undefined,
  selectedSpecs: Record<string, string>,
  exact: boolean = false
) {
  if (!sku) return false

  const normalizedSelected = Object.fromEntries(
    Object.entries(selectedSpecs)
      .map(([key, value]) => [String(key).trim(), String(value).trim()])
      .filter(([key, value]) => key && value)
  )
  const skuSpecs = buildSpecValueMap(sku.specValues)

  const matched = Object.entries(normalizedSelected).every(([key, value]) => skuSpecs[key] === value)
  if (!matched) return false
  if (!exact) return true

  return Object.keys(skuSpecs).length === Object.keys(normalizedSelected).length
}

export function findMatchingSkuItem(
  skuList: ProductSelectorSkuItem[],
  selectedSpecs: Record<string, string>,
  exact: boolean = false
) {
  return skuList.find((sku) => doesSkuMatchSelectedSpecs(sku, selectedSpecs, exact))
}

export function isSkuAvailable(stock?: ProductStockInfo) {
  if (!stock) return true
  if (stock.stockStatus === 0) return false
  if (stock.inStock === false) return false
  return true
}

export function getSkuDisplayPrice(sku?: ProductSkuInfo) {
  const displayPrice = Number(sku?.displayPrice)
  if (Number.isFinite(displayPrice) && displayPrice >= 0) return displayPrice

  const promotionPrice = Number(sku?.promotionPrice)
  if (Number.isFinite(promotionPrice) && promotionPrice >= 0) return promotionPrice

  const basePrice = Number(sku?.basePrice)
  if (Number.isFinite(basePrice) && basePrice >= 0) return basePrice

  return undefined
}

export function getSkuOriginalPrice(sku?: ProductSkuInfo) {
  const price = Number(sku?.compareAtPrice)
  if (Number.isFinite(price) && price >= 0) return price
  return undefined
}
