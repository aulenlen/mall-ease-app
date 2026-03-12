import { get } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { ProductVO, SkuInfo } from './product.types'

export function getProductDetail(spuId: number) {
  return get<ProductVO>(buildApiPath('PMS', `/spu/portal/${spuId}`))
}

interface SpecValueItem {
  attrId?: number | null
  attrName?: string
  attrValue?: string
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

export function findMatchingSku(skuList: SkuInfo[], selectedSpecs: Record<string, string>) {
  return skuList.find((sku) => {
    if (!sku.basic?.enableStatus) return false

    const skuSpecs = parseSkuAttrValues(sku.basic.attrValues)
    return Object.entries(selectedSpecs).every(([key, value]) => skuSpecs[key] === value)
  })
}
