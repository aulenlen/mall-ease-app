import type { CategoryDetailView, CategoryTreeVO, SidebarCategory, SubCategoryItem } from './category.types'

export type SubCategoryViewItem = SubCategoryItem & { iconName?: string }
export type CategoryDetailViewData = Omit<CategoryDetailView, 'subs'> & { subs: SubCategoryViewItem[] }

export function buildSidebarCategories(categories: CategoryTreeVO[]): SidebarCategory[] {
  const items: SidebarCategory[] = [{ id: 0, name: 'ALL' }]
  for (const cat of categories) {
    items.push({ id: cat.id, name: cat.name })
  }
  return items
}

export function convertToCategoryDetailViewData(cat: CategoryTreeVO): CategoryDetailViewData {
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
    recommends: cat.recommends || []
  }
}

