import type { RecommendProductRespVO } from './home.types'

export type EditorialContentBlockType =
  | 'heading'
  | 'paragraph'
  | 'image'
  | 'lead'
  | 'section'
  | 'productGroup'

export interface EditorialContentBlockRespVO {
  id?: string
  _type?: EditorialContentBlockType | string
  type?: EditorialContentBlockType | string
  level?: number
  content?: string
  url?: string
  alt?: string
  caption?: string
  anchor?: string
  title?: string
  spuIds?: number[]
  layout?: 'grid' | 'list' | 'carousel' | string
}

export interface EditorialContentDocumentRespVO {
  version?: number
  blocks?: EditorialContentBlockRespVO[]
}

export interface EditorialDetailRespVO {
  id?: number
  title?: string
  subTitle?: string
  coverPic?: string
  content?: EditorialContentDocumentRespVO
  editorSchemaVersion?: number
  extras?: Record<string, unknown>
  author?: string
  publishTime?: string
  products?: RecommendProductRespVO[]
}
