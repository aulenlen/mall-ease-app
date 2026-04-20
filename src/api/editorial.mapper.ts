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
  level: number
}

export type EditorialParagraphBlock = {
  id: string
  type: 'paragraph'
  text: string
}

export type EditorialImageBlock = {
  id: string
  type: 'image'
  url: string
  alt: string
  caption: string
}

export type EditorialProductGroupLayout = 'grid' | 'list' | 'carousel'

export type EditorialProductGroupBlock = {
  id: string
  type: 'product-group'
  title: string
  layout: EditorialProductGroupLayout
  spuIds: number[]
  products: HomeRecommendModel[]
}

export type EditorialBlockModel =
  | EditorialHeadingBlock
  | EditorialParagraphBlock
  | EditorialImageBlock
  | EditorialProductGroupBlock

export interface EditorialSectionModel {
  id: string
  anchor: string
  anchorId: string
  title: string
  blocks: EditorialBlockModel[]
}

export interface EditorialDetailModel {
  id: number
  title: string
  subTitle: string
  coverPic: string
  contentVersion: number
  editorSchemaVersion: number
  leadText: string
  introBlocks: EditorialBlockModel[]
  sections: EditorialSectionModel[]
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

const normalizeAnchor = (value: unknown, index: number) => {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return normalized || `section-${index + 1}`
}

const normalizeBlockType = (value?: string) => {
  const rawType = String(value || '').trim().toLowerCase()
  const type = rawType.replace(/[_-]+/g, '')
  if (type === 'text') return 'paragraph'
  if (
    type === 'heading' ||
    type === 'paragraph' ||
    type === 'image' ||
    type === 'lead' ||
    type === 'section' ||
    type === 'productgroup'
  ) {
    return type
  }
  return ''
}

const normalizeProductGroupLayout = (value: unknown): EditorialProductGroupLayout => {
  const layout = String(value || '').trim().toLowerCase()
  if (layout === 'list' || layout === 'carousel') return layout
  return 'grid'
}

const createParagraphBlock = (
  item: EditorialContentBlockRespVO | undefined,
  index: number
): EditorialParagraphBlock | null => {
  const id = normalizeBlockId(item?.id, index)
  const text = normalizeText(item?.content)
  if (!text) return null

  return {
    id,
    type: 'paragraph',
    text
  }
}

const lookupProducts = (spuIds: number[] | undefined, productsById: Map<number, HomeRecommendModel>) => {
  if (!Array.isArray(spuIds)) return []
  return spuIds
    .map((spuId) => Number(spuId || 0))
    .filter((spuId) => spuId > 0)
    .map((spuId) => productsById.get(spuId))
    .filter((item): item is HomeRecommendModel => !!item)
}

const buildEditorialContent = (
  content: EditorialContentDocumentRespVO | undefined | null,
  products: HomeRecommendModel[]
) => {
  const introBlocks: EditorialBlockModel[] = []
  const sections: EditorialSectionModel[] = []
  const productsById = new Map(products.map((item) => [Number(item.spuId || 0), item]))
  let leadText = ''
  let currentSection: EditorialSectionModel | null = null

  for (const [index, item] of (content?.blocks || []).entries()) {
    const type = normalizeBlockType(item?._type || item?.type)
    if (!type) continue

    if (type === 'section') {
      const anchor = normalizeAnchor(item?.anchor, sections.length)
      const title = normalizeText(item?.title) || `分段 ${sections.length + 1}`
      currentSection = {
        id: normalizeBlockId(item?.id, index),
        anchor,
        anchorId: `article-section-${anchor}`,
        title,
        blocks: []
      }
      sections.push(currentSection)
      continue
    }

    if (type === 'lead') {
      const text = normalizeText(item?.content)
      if (!text) continue

      if (!leadText) {
        leadText = text
        continue
      }

      const leadParagraph = createParagraphBlock(item, index)
      if (!leadParagraph) continue

      if (currentSection) currentSection.blocks.push(leadParagraph)
      else introBlocks.push(leadParagraph)
      continue
    }

    if (type === 'heading') {
      const text = normalizeText(item?.content)
      if (!text) continue

      const headingBlock: EditorialHeadingBlock = {
        id: normalizeBlockId(item?.id, index),
        type: 'heading',
        text,
        level: Math.min(Math.max(Number(item?.level || 2), 1), 6)
      }

      if (currentSection) currentSection.blocks.push(headingBlock)
      else introBlocks.push(headingBlock)
      continue
    }

    if (type === 'paragraph') {
      const paragraphBlock = createParagraphBlock(item, index)
      if (!paragraphBlock) continue

      if (currentSection) currentSection.blocks.push(paragraphBlock)
      else introBlocks.push(paragraphBlock)
      continue
    }

    if (type === 'image') {
      const url = normalizeText(item?.url)
      if (!url) continue

      const imageBlock: EditorialImageBlock = {
        id: normalizeBlockId(item?.id, index),
        type: 'image',
        url,
        alt: normalizeText(item?.alt),
        caption: normalizeText(item?.caption)
      }

      if (currentSection) currentSection.blocks.push(imageBlock)
      else introBlocks.push(imageBlock)
      continue
    }

    if (type === 'productgroup') {
      const spuIds = Array.isArray(item?.spuIds) ? item.spuIds.map((spuId) => Number(spuId || 0)).filter(Boolean) : []
      const groupBlock: EditorialProductGroupBlock = {
        id: normalizeBlockId(item?.id, index),
        type: 'product-group',
        title: normalizeText(item?.title),
        layout: normalizeProductGroupLayout(item?.layout),
        spuIds,
        products: lookupProducts(spuIds, productsById)
      }

      if (currentSection) currentSection.blocks.push(groupBlock)
      else introBlocks.push(groupBlock)
    }
  }

  return {
    leadText,
    introBlocks,
    sections
  }
}

export const createEmptyEditorialDetail = (): EditorialDetailModel => ({
  id: 0,
  title: '',
  subTitle: '',
  coverPic: '',
  contentVersion: 1,
  editorSchemaVersion: 1,
  leadText: '',
  introBlocks: [],
  sections: [],
  author: '',
  publishTime: '',
  products: []
})

export const toEditorialDetailModel = (item?: EditorialDetailRespVO | null): EditorialDetailModel => {
  const products = (item?.products || []).map(toHomeRecommendModel)
  const contentResult = buildEditorialContent(item?.content, products)

  return {
    id: Number(item?.id || 0),
    title: String(item?.title || ''),
    subTitle: String(item?.subTitle || ''),
    coverPic: String(item?.coverPic || ''),
    contentVersion: Number(item?.content?.version || 1),
    editorSchemaVersion: Number(item?.editorSchemaVersion || 1),
    leadText: contentResult.leadText,
    introBlocks: contentResult.introBlocks,
    sections: contentResult.sections,
    author: String(item?.author || ''),
    publishTime: String(item?.publishTime || ''),
    products
  }
}
