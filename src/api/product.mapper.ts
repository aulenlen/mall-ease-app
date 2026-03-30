import type {
  AttrValueInfo,
  ProductDetail,
  ProductDetailRespVO,
  ProductSelectorGroup,
  ProductSelectorModel,
  ProductSelectorRespVO,
  ProductSelectorSkuItem,
  ProductSkuSelectedModel,
  ProductSkuSelectedRespVO
} from './product.types'
import { extractSpecOptions, getSkuDisplayPrice, getSkuOptionGroups, getSkuOriginalPrice } from './product.api'
import { getColorHex } from '@/utils/color'

export type ProductPreview = {
  spuId: number
  name?: string
  minPrice?: number
  pic?: string
  subTitle?: string
  categoryName?: string
  brandName?: string
}

const DEFAULT_RECOMMEND_TITLE = '设计亮点'
const DEFAULT_RECOMMEND_TEXT = '用更轻松的方式，把日常穿搭整理得更舒服。'

const toAttrValueTextList = (items?: AttrValueInfo[]) =>
  (items || []).filter((item) => String(item?.attrName ?? '').trim() && String(item?.attrValue ?? '').trim())

const buildParamsMap = (items?: AttrValueInfo[]) => {
  const params: Record<string, string> = {}

  for (const item of toAttrValueTextList(items)) {
    params[String(item?.attrName).trim()] = String(item?.attrValue).trim()
  }

  return params
}

const buildSelectorGroups = (vo: ProductSelectorRespVO): ProductSelectorGroup[] => {
  const options = extractSpecOptions(vo.skuList || [], vo.specGroups || [])

  return options.map((item) => {
    const matched = (vo.specGroups || []).find((group) => String(group?.attrName ?? '').trim() === item.name)
    return {
      attrId: matched?.attrId,
      name: item.name,
      values: item.values
    }
  })
}

const normalizeSelectorSkuItems = (items?: ProductSelectorSkuItem[]) =>
  (items || []).map((item) => ({
    skuId: Number(item?.skuId ?? 0),
    specValues: toAttrValueTextList(item?.specValues),
    stock: item?.stock
  }))

export function createProductDetailPreview(preview: ProductPreview): ProductDetail {
  return {
    id: preview.spuId,
    name: preview.name || '',
    price: preview.minPrice ?? 0,
    images: preview.pic ? [preview.pic] : [],
    description: preview.subTitle || '正在加载商品信息...',
    categoryName: preview.categoryName || '精选商品',
    specs: [],
    sizes: [],
    params: {},
    detailSections: [],
    rating: 4.9,
    reviewCount: 0,
    brandName: preview.brandName,
    subTitle: preview.subTitle,
    minPrice: preview.minPrice,
    defaultSpecValues: []
  }
}

export function convertToProductDetail(vo: ProductDetailRespVO): ProductDetail {
  const spu = vo.spu
  const spuDetail = vo.spuDetail
  const sale = vo.sale
  const brand = vo.brand
  const category = vo.category
  const currentSku = vo.currentSku
  const defaultSpecValues = toAttrValueTextList(vo.selection?.selectedSpecValues)

  const currentPrice = getSkuDisplayPrice(currentSku)
  const originalPrice = getSkuOriginalPrice(currentSku)
  const minPrice = Number(sale?.minPrice ?? currentPrice ?? 0)
  const maxPrice = Number(sale?.maxPrice ?? currentPrice ?? minPrice)
  const totalSale = Number(sale?.totalSale ?? 0)

  const params = buildParamsMap(vo.params)
  if (!params['品牌'] && brand?.name) params['品牌'] = brand.name
  if (!params['单位'] && spu?.unit) params['单位'] = spu.unit
  if (!params['重量'] && Number.isFinite(Number(spu?.weight))) params['重量'] = `${Number(spu?.weight)}g`
  if (!params['总销量'] && totalSale > 0) params['总销量'] = `${totalSale}+`

  const serviceList = (spuDetail?.services || [])
    .map((item) => String(item?.name ?? '').trim())
    .filter(Boolean)
  if (!serviceList.length && String(spuDetail?.afterSaleService ?? '').trim()) {
    serviceList.push(String(spuDetail?.afterSaleService).trim())
  }

  const albumPics = Array.isArray(spu?.albumPics) ? (spu?.albumPics || []).filter(Boolean) : []
  const images = albumPics.length ? albumPics : [spu?.pic || '']
  const detailSections = [
    {
      type: 'header' as const,
      img: images[1] || images[0] || '',
      title: spuDetail?.detailTitle || DEFAULT_RECOMMEND_TITLE,
      text: spu?.subTitle || DEFAULT_RECOMMEND_TEXT
    },
    {
      type: 'feature' as const,
      img: images[2] || images[0] || '',
      title: '材质与做工',
      text: spuDetail?.detailDesc || '精选面料，细节工艺更利落，适合日常反复使用。'
    }
  ]

  const selectorOptions = extractSpecOptions(
    defaultSpecValues.length
      ? [
          {
            skuId: Number(vo.selection?.defaultSkuId ?? currentSku?.id ?? 0),
            specValues: defaultSpecValues
          }
        ]
      : []
  )
  const { colorGroup, sizeGroup } = getSkuOptionGroups(selectorOptions)

  return {
    id: Number(spu?.id ?? vo.id ?? 0),
    name: spu?.name || vo.name || '',
    price: currentPrice ?? minPrice,
    originalPrice:
      typeof currentPrice === 'number' &&
      typeof originalPrice === 'number' &&
      originalPrice > currentPrice
        ? originalPrice
        : undefined,
    images,
    description: spu?.description || spu?.subTitle || '精选好物，兼顾舒适和日常搭配。',
    categoryName: category?.name || spu?.categoryName || '精选商品',
    specs: (colorGroup?.values || []).map((name) => ({
      name,
      colorHex: getColorHex(name)
    })),
    sizes: sizeGroup?.values || [],
    params,
    detailSections,
    rating: 4.9,
    reviewCount: totalSale,
    brandName: brand?.name || spu?.brandName,
    subTitle: spu?.subTitle,
    minPrice,
    maxPrice,
    totalSale,
    serviceList,
    defaultSkuId: Number(vo.selection?.defaultSkuId ?? currentSku?.id ?? 0) || undefined,
    defaultSpecValues,
    currentSku,
    hasSkuSelector: defaultSpecValues.length > 0
  }
}

export function convertToProductSelector(vo: ProductSelectorRespVO): ProductSelectorModel {
  return {
    spuId: Number(vo.spuId ?? 0),
    defaultSkuId: Number(vo.selection?.defaultSkuId ?? 0) || undefined,
    selectedSpecValues: toAttrValueTextList(vo.selection?.selectedSpecValues),
    groups: buildSelectorGroups(vo),
    skuItems: normalizeSelectorSkuItems(vo.skuList)
  }
}

export function convertToProductSkuSelected(vo: ProductSkuSelectedRespVO): ProductSkuSelectedModel {
  const currentPrice = getSkuDisplayPrice(vo.sku)
  const originalPrice = getSkuOriginalPrice(vo.sku)

  return {
    skuId: Number(vo.sku?.id ?? 0) || undefined,
    price: currentPrice,
    originalPrice:
      typeof currentPrice === 'number' &&
      typeof originalPrice === 'number' &&
      originalPrice > currentPrice
        ? originalPrice
        : undefined,
    image: vo.sku?.pic,
    specValues: toAttrValueTextList(vo.specValues),
    stock: vo.stock
  }
}
