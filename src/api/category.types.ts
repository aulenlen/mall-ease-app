/**
 * 分类页数据类型定义
 * 根据后端 OpenAPI 规范定义 (/v3/api-docs)
 */
import type { HomeRecommendVO } from './home.types'

// ==================== 分类树节点 ====================
export interface CategoryTreeVO {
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
    children?: CategoryTreeVO[]
    /** 推荐商品 */
    recommends?: HomeRecommendVO[]
}

// ==================== 前端适配类型 ====================
/**
 * 侧边栏分类项（用于左侧导航）
 */
export interface SidebarCategory {
    id: number | string
    name: string
    /** 英文名，用于显示 */
    enName?: string
}

/**
 * 分类详情视图（用于右侧内容区）
 */
export interface CategoryDetailView {
    id: number
    name: string
    enName: string
    /** 分类大图（用于 Banner） */
    banner?: string
    /** 季节/系列标签 */
    season?: string
    /** 子分类列表 */
    subs: SubCategoryItem[]
    /** 推荐商品列表 */
    recommends: HomeRecommendVO[]
}

/**
 * 子分类项
 */
export interface SubCategoryItem {
    id: number
    name: string
    /** 图片：优先使用 icon，备用使用推荐商品图 */
    img: string
}
