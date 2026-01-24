import type { ProductDetail, ProductVO } from './product.types'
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

export function createProductDetailPreview(preview: ProductPreview): ProductDetail {
  return {
    id: preview.spuId,
    name: preview.name || '',
    price: preview.minPrice ?? 0,
    images: preview.pic ? [preview.pic] : [],
    description: preview.subTitle || '加载中...',
    categoryName: preview.categoryName || '精选',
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

export function convertToProductDetail(vo: ProductVO): ProductDetail {
  const { spuBasic, spuDetail, brand, category, skuList } = vo

  const specOptions = extractSpecOptions(skuList || [])
  const colorSpec = specOptions.find((s) => s.name.includes('颜色') || s.name.includes('材质') || s.name.includes('Color'))
  const sizeSpec = specOptions.find((s) =>
    s.name.includes('尺码') || s.name.includes('尺寸') || s.name.includes('规格') || s.name.includes('Size')
  )

  const specs = (colorSpec?.values || ['默认']).map((name) => ({
    name,
    colorHex: getColorHex(name)
  }))

  const sizes = sizeSpec?.values || ['均码']

  const firstSkuPrice = skuList?.[0]?.price?.price || 0
  const minPrice = spuDetail?.minPrice ?? firstSkuPrice
  const maxPrice = spuDetail?.maxPrice ?? firstSkuPrice
  const totalSale = spuDetail?.totalSale ?? 0
  const totalStock = spuDetail?.totalStock

  const params: Record<string, string> = {
    '品牌': brand?.name || '自营',
    '单位': spuBasic?.unit || '件',
    '重量': spuBasic?.weight ? `${spuBasic.weight}g` : '-',
    '总销量': totalSale ? `${totalSale}+` : '-'
  }

  const detailSections = [
    {
      type: 'header' as const,
      img: spuBasic?.albumPicList?.[1] || spuBasic?.pic || '',
      title: 'DESIGN PHILOSOPHY',
      text: spuDetail?.detailTitle || 'Designed for the modern lifestyle.'
    },
    {
      type: 'feature' as const,
      img: spuBasic?.albumPicList?.[2] || spuBasic?.pic || '',
      title: 'MATERIAL & CRAFTSMANSHIP',
      text: spuDetail?.detailDesc || 'Premium quality materials and meticulous craftsmanship.'
    }
  ]

  return {
    id: spuBasic?.id || 0,
    name: spuBasic?.name || '',
    price: minPrice,
    originalPrice: skuList?.[0]?.price?.originalPrice,
    images: spuBasic?.albumPicList?.length ? spuBasic.albumPicList : [spuBasic?.pic || ''],
    description: spuBasic?.description || spuBasic?.subTitle || '精选好物',
    categoryName: category?.name || '精选',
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
