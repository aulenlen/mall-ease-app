import type { RecommendProductRespVO } from './home.types'

export type EditorialContentBlockType = 'heading' | 'paragraph' | 'image'

export interface EditorialContentBlockRespVO {
  id?: string
  type?: EditorialContentBlockType
  content?: string
  url?: string
  alt?: string
  caption?: string
}

export interface EditorialContentDocumentRespVO {
  version?: number
  blocks?: EditorialContentBlockRespVO[]
}

export interface EditorialDetailRespVO {
  id?: number
  seriesName?: string
  volumeNo?: number
  title?: string
  subTitle?: string
  coverPic?: string
  content?: EditorialContentDocumentRespVO
  author?: string
  publishTime?: string
  products?: RecommendProductRespVO[]
}
