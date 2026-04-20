import type { HomeRecommendModel } from './home.mapper'

export type BannerStorySectionType = 'highlight' | 'banner' | 'normal'

export interface HomeBannerDisplayModel {
  tag: string
  title: string
  ctaText: string
}

export interface BannerStorySectionModel {
  id: string
  title: string
  subTitle: string
  description: string
  type: BannerStorySectionType
  bannerImage: string
  bannerEyebrow: string
  bannerTitle: string
  products: HomeRecommendModel[]
}

export interface BannerStoryDetailModel {
  id: string
  tag: string
  title: string
  ctaText: string
  coverPic: string
  heroEyebrow: string
  heroKicker: string
  storyTitle: string
  storyContent: string
  sections: BannerStorySectionModel[]
}
