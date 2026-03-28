/**
 * 请求工具类 - 适配 uni-app 的 HTTP 请求封装
 */

import { hideLoading, toast, toastLoading } from "@/utils/feedback";
import { emitAuthExpired } from '@/utils/authEvents'

// API 基础配置
const BASE_URL = import.meta.env.VITE_BASE_API || 'http://localhost:9051'

// Token 存储 Key
const TOKEN_KEY = 'Authorization'

/**
 * 获取 Token
 */
export function getToken(): string | null {
    return uni.getStorageSync(TOKEN_KEY) || null
}

/**
 * 设置 Token
 */
export function setToken(token: string): void {
    uni.setStorageSync(TOKEN_KEY, token)
}

/**
 * 清除 Token
 */
export function removeToken(): void {
    uni.removeStorageSync(TOKEN_KEY)
}

/**
 * 请求配置接口
 */
interface RequestConfig {
    url: string
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
    data?: any
    header?: Record<string, string>
    showLoading?: boolean
    showError?: boolean
}

/**
 * 响应数据接口
 */
export interface ResponseData<T = any> {
    code: number
    message: string
    data: T
}

let lastAuthExpiredAt = 0
const handleAuthExpired = (payload: { url: string; message?: string; hadToken: boolean; showToast: boolean }) => {
    const now = Date.now()
    if (now - lastAuthExpiredAt < 800) return
    lastAuthExpiredAt = now

    removeToken()
    try {
        uni.removeStorageSync('userInfo')
    } catch {
        // ignore
    }

    emitAuthExpired({ url: payload.url, message: payload.message })
    if (payload.showToast) toast(payload.hadToken ? '登录已过期，请重新登录' : '请先登录')
}

/**
 * 统一请求方法
 */
export function request<T = any>(config: RequestConfig): Promise<ResponseData<T>> {
    const { url, method = 'GET', data, header = {}, showLoading = false, showError = true } = config

    const headers: Record<string, string> = { ...header }

    if (showLoading) {
        toastLoading('加载中...', true)
    }

    // 添加 Token
    const authToken = getToken()
    if (authToken && !headers['Authorization']) {
        headers['Authorization'] = `Bearer ${authToken}`
    }

    // 设置默认 Content-Type
    if (!headers['Content-Type']) {
        headers['Content-Type'] = 'application/json'
    }

    return new Promise((resolve, reject) => {
        uni.request({
            url: BASE_URL + url,
            method,
            data,
            header: headers,
            success: (res: any) => {
                if (showLoading) {
                    hideLoading()
                }

                const response = res.data as ResponseData<T> | undefined
                const statusCode = Number(res?.statusCode ?? 0)
                const successCodes = [200, 0]
                const businessCode = Number((response as any)?.code ?? NaN)

                if (statusCode === 401 || statusCode === 403 || businessCode === 401 || businessCode === 403) {
                    handleAuthExpired({ url, message: response?.message, hadToken: !!authToken, showToast: showError })
                    reject(new Error(response?.message || '未登录或登录已过期'))
                    return
                }

                if (response && successCodes.includes(response.code)) {
                    resolve(response)
                } else {
                    if (showError) {
                        toast(response?.message || '请求失败')
                    }
                    reject(new Error(response?.message || '请求失败'))
                }
            },
            fail: (err) => {
                if (showLoading) {
                    hideLoading()
                }
                if (showError) {
                    toast('网络请求失败')
                }
                reject(err)
            }
        })
    })
}

/**
 * GET 请求
 */
export function get<T = any>(url: string, data?: any, options?: Partial<RequestConfig>): Promise<ResponseData<T>> {
    return request<T>({ url, method: 'GET', data, ...options })
}

/**
 * POST 请求
 */
export function post<T = any>(url: string, data?: any, options?: Partial<RequestConfig>): Promise<ResponseData<T>> {
    return request<T>({ url, method: 'POST', data, ...options })
}

/**
 * PUT 请求
 */
export function put<T = any>(url: string, data?: any, options?: Partial<RequestConfig>): Promise<ResponseData<T>> {
    return request<T>({ url, method: 'PUT', data, ...options })
}

/**
 * DELETE 请求
 */
export function del<T = any>(url: string, data?: any, options?: Partial<RequestConfig>): Promise<ResponseData<T>> {
    return request<T>({ url, method: 'DELETE', data, ...options })
}

export default {
    request,
    get,
    post,
    put,
    del,
    getToken,
    setToken,
    removeToken
}
