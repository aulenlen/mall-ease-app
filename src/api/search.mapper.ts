import type { HomeRecommendVO } from './home.types'
import type { SearchProductVO, SearchRequest, SpuSearchQuery } from './search.types'

export function convertHomeRecommendToSearchProduct(item: HomeRecommendVO): SearchProductVO {
  return {
    spuId: item.spuId,
    name: item.name,
    subTitle: item.subTitle,
    pic: item.pic,
    categoryId: item.categoryId ?? 0,
    categoryPath: item.categoryPath,
    categoryName: '精选',
    brandName: item.brandName,
    minPrice: item.minPrice,
    maxPrice: item.maxPrice,
    sale: item.sale,
    isNew: item.isNew
  }
}

export function convertToApiQuery(params: SearchRequest): SpuSearchQuery {
  const query: SpuSearchQuery = {
    pageNum: params.pageNum || 1,
    pageSize: params.pageSize || 20,
    keyword: params.keyword,
    categoryId: params.categoryId,
    categoryPath: params.categoryPath,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    attrValues: params.attrValues,
    needAggregation: params.needAggregation ?? true
  }

  // 品牌ID：优先使用 brandIds，其次兼容 brandId
  if (params.brandIds?.length) {
    query.brandIds = params.brandIds
  } else if (params.brandId) {
    query.brandIds = [params.brandId]
  }

  // 排序类型：优先使用 sortType，其次兼容 sortBy/sortOrder
  if (typeof params.sortType === 'number') {
    query.sortType = params.sortType
  } else if (params.sortBy) {
    switch (params.sortBy) {
      case 'sale':
        query.sortType = 1
        break
      case 'price':
        query.sortType = params.sortOrder === 'desc' ? 3 : 2
        break
      case 'new':
        query.sortType = 4
        break
      default:
        query.sortType = 0
    }
  }

  return query
}

