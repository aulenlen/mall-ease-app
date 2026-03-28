import type { HomeRecommendModel } from './home.mapper'
import type {
  PageProductItemVO,
  ProductItemVO,
  ProductSearchResultVO,
  SearchFilterVO,
  SearchProductVO,
  SearchRequest,
  SpuSearchQuery
} from './search.types'

export interface SearchProductModel extends SearchProductVO {}

export interface SearchPageModel {
  pageNum: number
  pageSize: number
  totalPage: number
  total: number
  list: SearchProductModel[]
}

export interface SearchFiltersModel extends SearchFilterVO {}

export interface SearchResultModel {
  products: SearchPageModel
  filters?: SearchFiltersModel
}

export function toSearchProductModel(item?: SearchProductVO | ProductItemVO | null): SearchProductModel {
  const extendedItem = item as Partial<SearchProductVO> | null | undefined
  const rawSpecValues = extendedItem?.specValues
  const specValues = Array.isArray(rawSpecValues) ? rawSpecValues : undefined
  const rawParams = extendedItem?.params
  const params = rawParams ? { ...rawParams } : undefined
  const matchType = extendedItem?._matchType

  return {
    spuId: Number(item?.spuId || 0),
    name: String(item?.name || ''),
    highlightName: item?.highlightName ?? undefined,
    subTitle: item?.subTitle,
    pic: String(item?.pic || ''),
    brandId: item?.brandId,
    brandName: item?.brandName,
    categoryId: Number(item?.categoryId || 0),
    categoryName: item?.categoryName,
    minPrice: Number(item?.minPrice || 0),
    maxPrice: item?.maxPrice,
    sale: item?.sale,
    inStock: item?.inStock,
    isNew: item?.isNew,
    score: item?.score,
    specValues,
    params,
    _matchType: matchType
  }
}

export function toSearchPageModel(page?: PageProductItemVO | null): SearchPageModel {
  return {
    pageNum: Number(page?.pageNum || 1),
    pageSize: Number(page?.pageSize || 20),
    totalPage: Number(page?.totalPage || 0),
    total: Number(page?.total || 0),
    list: (page?.list || []).map(toSearchProductModel)
  }
}

export function toSearchFiltersModel(filters?: SearchFilterVO | null): SearchFiltersModel | undefined {
  if (!filters) return undefined
  return {
    brands: filters.brands || [],
    categories: filters.categories || [],
    attrs: filters.attrs || [],
    priceRanges: filters.priceRanges || []
  }
}

export function toSearchResultModel(result?: ProductSearchResultVO | null): SearchResultModel {
  return {
    products: toSearchPageModel(result?.products),
    filters: toSearchFiltersModel(result?.filters)
  }
}

export function convertHomeRecommendToSearchProduct(item: HomeRecommendModel): SearchProductModel {
  return {
    spuId: item.spuId,
    name: item.name,
    subTitle: item.subTitle,
    pic: item.pic,
    categoryId: item.categoryId ?? 0,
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
