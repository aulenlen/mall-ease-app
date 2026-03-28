/**
 * 首页 API
 * 对接后端 /portal/home 聚合接口
 */
import { get, type ResponseData } from '@/utils/request'
import { buildApiPath } from './api-config'
import { toHomePageModel, type HomePageModel } from './home.mapper'
import type { HomePageRespVO } from './home.types'

/**
 * 获取首页聚合数据
 * GET /api/v1/portal/home
 */
export function getHomeData() {
    return get<HomePageRespVO>(buildApiPath('APP', '/home')).then((res): ResponseData<HomePageModel> => ({
        ...res,
        data: toHomePageModel(res.data)
    }))
}
