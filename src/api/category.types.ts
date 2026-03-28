/**
 * 分类页数据类型定义
 * 根据后端 OpenAPI 规范定义 (/v3/api-docs)
 */
import type { RecommendProductRespVO } from './home.types'

// ==================== 分类树节点 ====================
export interface CategoryTreeRespVO {
    /** 分类ID */
    id: number
    /** 父分类ID，0表示顶级分类 */
    parentId: number
    /** 分类名称 */
    name: string
    /** 层级深度：0=一级，1=二级，2=三级 */
    level: number
    /** 分类图标 */
    icon?: string
    /** 分类大图URL（用于专题页、banner等） */
    image?: string
    /** 排序值，越小越靠前 */
    sort: number
    /** 子分类 */
    children?: CategoryTreeRespVO[]
    /** 推荐商品 */
    recommends?: RecommendProductRespVO[]
}
