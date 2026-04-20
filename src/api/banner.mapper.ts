import type { BannerStoryDetailModel, HomeBannerDisplayModel } from './banner.types'
import type { HomeBannerModel, HomeRecommendModel } from './home.mapper'

const normalizeText = (value?: string | number | null) => String(value ?? '').trim()

export const getHomeBannerStoryId = (banner?: HomeBannerModel | null) => {
  const targetId = Number(banner?.targetId || 0)
  if (targetId > 0) return String(targetId)
  return normalizeText(banner?.id)
}

export const canOpenHomeBannerStory = (banner?: HomeBannerModel | null) => {
  const type = Number(banner?.type ?? 0)
  const targetId = Number(banner?.targetId || 0)
  const url = normalizeText(banner?.url)

  if (type === 2 || type === 3) return targetId > 0
  if (type === 4) return /^https?:\/\//i.test(url)
  return false
}

export const toHomeBannerDisplayModel = (
  banner?: HomeBannerModel | null,
  _index = 0
): HomeBannerDisplayModel => {
  const type = Number(banner?.type ?? 0)
  let ctaText = ''

  if (type === 2) ctaText = '查看商品'
  else if (type === 3) ctaText = '阅读内容'
  else if (type === 4) ctaText = '立即前往'

  return {
    tag: normalizeText(banner?.subTitle),
    title: normalizeText(banner?.title),
    ctaText
  }
}

export const createEmptyBannerStoryDetail = (): BannerStoryDetailModel => ({
  id: '',
  tag: '',
  title: '',
  ctaText: '',
  coverPic: '',
  heroEyebrow: '',
  heroKicker: '',
  storyTitle: '',
  storyContent: '',
  sections: []
})

export const toBannerStoryDetailModel = (
  _bannerId: string | number,
  _banners: HomeBannerModel[] = [],
  _recommendProducts: HomeRecommendModel[] = []
): BannerStoryDetailModel => createEmptyBannerStoryDetail()
