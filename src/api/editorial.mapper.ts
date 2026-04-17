import { toHomeRecommendModel, type HomeRecommendModel } from './home.mapper'
import type {
  EditorialContentBlockRespVO,
  EditorialContentDocumentRespVO,
  EditorialDetailRespVO
} from './editorial.types'

export type EditorialHeadingBlock = {
  id: string
  type: 'heading'
  text: string
}

export type EditorialParagraphBlock = {
  id: string
  type: 'paragraph'
  text: string
  lead?: boolean
}

export type EditorialImageBlock = {
  id: string
  type: 'image'
  url: string
  alt: string
  caption: string
}

export type EditorialBlockModel = EditorialHeadingBlock | EditorialParagraphBlock | EditorialImageBlock

export interface EditorialDetailModel {
  id: number
  seriesName?: string
  volumeNo?: number
  title: string
  subTitle: string
  coverPic: string
  contentVersion: number
  blocks: EditorialBlockModel[]
  author: string
  publishTime: string
  products: HomeRecommendModel[]
}

const normalizeText = (value?: string) =>
  String(value || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()

const normalizeBlockId = (value: unknown, index: number) => {
  const id = String(value ?? '').trim()
  return id || `block-${index + 1}`
}

const normalizeBlockType = (value?: string) => {
  const type = String(value || '').trim().toLowerCase()
  if (type === 'text') return 'paragraph'
  if (type === 'heading' || type === 'paragraph' || type === 'image') return type
  return ''
}

const toEditorialBlockModel = (
  item: EditorialContentBlockRespVO | undefined,
  index: number
): EditorialBlockModel | null => {
  const type = normalizeBlockType(item?.type)
  if (!type) return null

  const id = normalizeBlockId(item?.id, index)

  if (type === 'image') {
    const url = normalizeText(item?.url)
    if (!url) return null

    return {
      id,
      type: 'image',
      url,
      alt: normalizeText(item?.alt),
      caption: normalizeText(item?.caption)
    }
  }

  const text = normalizeText(item?.content)
  if (!text) return null

  if (type === 'heading') {
    return {
      id,
      type: 'heading',
      text
    }
  }

  return {
    id,
    type: 'paragraph',
    text
  }
}

const buildEditorialBlocks = (content?: EditorialContentDocumentRespVO | null): EditorialBlockModel[] => {
  const blocks = (content?.blocks || [])
    .map((item, index) => toEditorialBlockModel(item, index))
    .filter((item): item is EditorialBlockModel => !!item)

  let leadAssigned = false

  return blocks.map((block) => {
    if (block.type !== 'paragraph') return block
    if (leadAssigned) return { ...block, lead: false }

    leadAssigned = true
    return { ...block, lead: true }
  })
}

export const createEmptyEditorialDetail = (): EditorialDetailModel => ({
  id: 0,
  seriesName: '',
  volumeNo: undefined,
  title: '',
  subTitle: '',
  coverPic: '',
  contentVersion: 1,
  blocks: [],
  author: '',
  publishTime: '',
  products: []
})

export const toEditorialDetailModel = (item?: EditorialDetailRespVO | null): EditorialDetailModel => {
  return {
    id: Number(item?.id || 0),
    seriesName: String(item?.seriesName || ''),
    volumeNo: typeof item?.volumeNo === 'number' ? Number(item.volumeNo) : undefined,
    title: String(item?.title || ''),
    subTitle: String(item?.subTitle || ''),
    coverPic: String(item?.coverPic || ''),
    contentVersion: Number(item?.content?.version || 1),
    blocks: buildEditorialBlocks(item?.content),
    author: String(item?.author || ''),
    publishTime: String(item?.publishTime || ''),
    products: (item?.products || []).map(toHomeRecommendModel)
  }
}
