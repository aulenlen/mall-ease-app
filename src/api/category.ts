/**
 * 分类页 API
 * 对接后端 /portal/categories 聚合接口
 */
import { get, type ResponseData } from '@/utils/request'
import { buildApiPath } from './api-config'
import { toCategoryTreeModels, type CategoryTreeModel } from './category.mapper'
import type { CategoryTreeRespVO } from './category.types'

/**
 * 获取分类树数据
 * GET /api/v1/portal/categories
 * 返回完整的分类树，包含子分类和推荐商品
 */
export function getCategoryTree() {
    return get<CategoryTreeRespVO[]>(buildApiPath('APP', '/categories')).then((res): ResponseData<CategoryTreeModel[]> => ({
        ...res,
        data: toCategoryTreeModels(res.data)
    }))
}
