import type { ProductDetail, ProductDetailRespVO } from './product.types'
import { extractSpecOptions } from './product.api'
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
    minPrice: preview.minPrice
  }
}

export function convertToProductDetail(vo: ProductDetailRespVO): ProductDetail {
  const { spuBasic, spuDetail, brand, category, skuList } = vo

  const specOptions = extractSpecOptions(skuList || [])
  const colorSpec = specOptions.find((item) =>
    item.name.includes('颜色') || item.name.includes('材质') || item.name.toLowerCase().includes('color')
  )
  const sizeSpec = specOptions.find((item) =>
    item.name.includes('尺码') || item.name.includes('尺寸') || item.name.includes('规格') || item.name.toLowerCase().includes('size')
  )

  const specs = (colorSpec?.values || ['默认']).map((name) => ({
    name,
    colorHex: getColorHex(name)
  }))
  const sizes = sizeSpec?.values || ['均码']

  const firstSkuPrice = Number(skuList?.[0]?.price?.promotionPrice ?? skuList?.[0]?.price?.basePrice ?? 0)
  const minPrice = spuDetail?.minPrice ?? firstSkuPrice
  const maxPrice = spuDetail?.maxPrice ?? firstSkuPrice
  const totalSale = spuDetail?.totalSale ?? 0
  const totalStock = spuDetail?.inStock === false ? 0 : undefined
  const originalPrice = Number(skuList?.[0]?.price?.compareAtPrice)

  const params: Record<string, string> = {
    品牌: brand?.name || '自营',
    单位: spuBasic?.unit || '件',
    重量: spuBasic?.weight ? `${spuBasic.weight}g` : '-',
    总销量: totalSale ? `${totalSale}+` : '-'
  }

  const detailSections = [
    {
      type: 'header' as const,
      img: spuBasic?.albumPicList?.[1] || spuBasic?.pic || '',
      title: spuDetail?.detailTitle || DEFAULT_RECOMMEND_TITLE,
      text: spuBasic?.subTitle || DEFAULT_RECOMMEND_TEXT
    },
    {
      type: 'feature' as const,
      img: spuBasic?.albumPicList?.[2] || spuBasic?.pic || '',
      title: '材质与做工',
      text: spuDetail?.detailDesc || '精选面料，细节工艺更利落，适合日常反复穿着。'
    }
  ]

  return {
    id: spuBasic?.id || 0,
    name: spuBasic?.name || '',
    price: minPrice,
    originalPrice: Number.isFinite(originalPrice) ? originalPrice : undefined,
    images: spuBasic?.albumPicList?.length ? spuBasic.albumPicList : [spuBasic?.pic || ''],
    description: spuBasic?.description || spuBasic?.subTitle || '精选好物，兼顾舒适和日常搭配。',
    categoryName: category?.name || '精选商品',
    specs,
    sizes,
    params,
    detailSections,
    rating: 4.9,
    reviewCount: totalSale,
    skuList,
    brandName: brand?.name,
    subTitle: spuBasic?.subTitle,
    minPrice,
    maxPrice,
    totalSale,
    totalStock,
    serviceList: spuDetail?.serviceList
  }
}
