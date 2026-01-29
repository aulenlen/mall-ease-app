/**
 * 分类页 API
 * 对接后端 /bff/category 聚合接口
 */
import { get } from '@/utils/request'
import { buildApiPath } from './api-config'
import type { CategoryTreeVO } from './category.types'

/**
 * 获取分类树数据
 * GET /bff/category/tree
 * 返回完整的分类树，包含子分类和推荐商品
 */
export function getCategoryTree() {
    return get<CategoryTreeVO[]>(buildApiPath('APP', '/category/tree'))
}
