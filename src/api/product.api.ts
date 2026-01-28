/**
 * 商品详情 API
 * 对接后端 /product/spu/portal 接口
 */
import { get } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { ProductVO, SkuInfo } from './product.types'

/**
 * 获取商品详情
 * GET /product/spu/portal/{spuId}
 * @param spuId SPU ID
 */
export function getProductDetail(spuId: number) {
    return get<ProductVO>(buildApiPath('PMS', `/spu/portal/${spuId}`))
}

/**
 * 规格值数组项的类型（后端返回的格式）
 */
interface SpecValueItem {
    attrId?: number | null
    attrName?: string
    attrValue?: string
}

/**
 * 解析 SKU 的规格值 JSON
 * 后端返回格式：[{specId, specName, value}, ...]
 * 转换为：{ specName: value, ... }
 * 
 * @param attrValuesJson SKU 的 attrValues 字段（JSON 字符串）
 * @returns 解析后的规格对象，如 { "颜色": "黑色", "尺寸": "XL" }
 */
export function parseSkuAttrValues(attrValuesJson?: string): Record<string, string> {
    if (!attrValuesJson) return {}

    try {
        const parsed = JSON.parse(attrValuesJson)

        // 检查是否是数组格式（后端实际返回的格式）
        if (Array.isArray(parsed)) {
            const result: Record<string, string> = {}
            for (const item of parsed as SpecValueItem[]) {
                if (item.attrName && item.attrValue) {
                    result[item.attrName] = item.attrValue
                }
            }
            return result
        }

        // 兼容对象格式（如 { "颜色": "黑色" }）
        if (typeof parsed === 'object' && parsed !== null) {
            return parsed as Record<string, string>
        }

        return {}
    } catch {
        console.warn('[Product API] 解析 SKU attrValues JSON 失败:', attrValuesJson)
        return {}
    }
}

/**
 * 从 SKU 列表中提取规格选项
 * @param skuList SKU 列表
 * @returns 规格选项数组，如 [{ name: "颜色", values: ["黑色", "白色"] }, { name: "尺寸", values: ["S", "M", "L"] }]
 */
export function extractSpecOptions(skuList: SkuInfo[]) {
    const specMap = new Map<string, Set<string>>()

    for (const sku of skuList) {
        if (!sku.basic?.enableStatus) continue // 跳过禁用的 SKU

        const specs = parseSkuAttrValues(sku.basic.attrValues)
        for (const [specName, specValue] of Object.entries(specs)) {
            if (!specMap.has(specName)) {
                specMap.set(specName, new Set())
            }
            specMap.get(specName)!.add(specValue)
        }
    }

    return Array.from(specMap.entries()).map(([name, values]) => ({
        name,
        values: Array.from(values)
    }))
}

/**
 * 根据选中的规格值查找对应的 SKU
 * @param skuList SKU 列表
 * @param selectedSpecs 选中的规格值，如 { "颜色": "黑色", "尺寸": "XL" }
 * @returns 匹配的 SKU，或 undefined
 */
export function findMatchingSku(
    skuList: SkuInfo[],
    selectedSpecs: Record<string, string>
) {
    return skuList.find(sku => {
        if (!sku.basic?.enableStatus) return false

        const skuSpecs = parseSkuAttrValues(sku.basic.attrValues)
        return Object.entries(selectedSpecs).every(
            ([key, value]) => skuSpecs[key] === value
        )
    })
}
