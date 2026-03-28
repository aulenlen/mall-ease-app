import type { CategoryTreeRespVO } from './category.types'
import { toHomeRecommendModel, type HomeRecommendModel } from './home.mapper'

export interface SidebarCategoryModel {
  id: number | string
  name: string
  enName?: string
}

export interface SubCategoryViewItem {
  id: number
  name: string
  img: string
  iconName?: string
}

export interface CategoryDetailViewData {
  id: number
  name: string
  enName: string
  banner?: string
  season?: string
  subs: SubCategoryViewItem[]
  recommends: HomeRecommendModel[]
}

export interface CategoryTreeModel {
  id: number
  parentId: number
  name: string
  level: number
  icon?: string
  image?: string
  sort: number
  children: CategoryTreeModel[]
  recommends: HomeRecommendModel[]
}

export function toCategoryTreeModel(category?: CategoryTreeRespVO | null): CategoryTreeModel {
  return {
    id: Number(category?.id || 0),
    parentId: Number(category?.parentId || 0),
    name: String(category?.name || ''),
    level: Number(category?.level || 0),
    icon: category?.icon,
    image: category?.image,
    sort: Number(category?.sort || 0),
    children: (category?.children || []).map(toCategoryTreeModel),
    recommends: (category?.recommends || []).map(toHomeRecommendModel)
  }
}

export function toCategoryTreeModels(categories?: CategoryTreeRespVO[] | null): CategoryTreeModel[] {
  return (categories || []).map(toCategoryTreeModel)
}

export function buildSidebarCategories(categories: CategoryTreeModel[]): SidebarCategoryModel[] {
  const items: SidebarCategoryModel[] = [{ id: 0, name: 'ALL' }]
  for (const cat of categories) {
    items.push({ id: cat.id, name: cat.name })
  }
  return items
}

export function convertToCategoryDetailViewData(cat: CategoryTreeModel): CategoryDetailViewData {
  const subs: SubCategoryViewItem[] = (cat.children || []).map((child) => ({
    id: child.id,
    name: child.name,
    img: child.image || child.recommends?.[0]?.pic || '',
    iconName: child.icon
  }))

  return {
    id: cat.id,
    name: cat.name,
    enName: cat.name.toUpperCase(),
    banner: cat.image || cat.recommends?.[0]?.pic || '',
    season: 'SS 2026',
    subs,
    recommends: cat.recommends
  }
}
