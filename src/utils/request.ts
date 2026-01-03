/**
 * 请求工具类 - 适配 uni-app 的 HTTP 请求封装
 */

// API 基础配置
const BASE_URL = import.meta.env.VITE_BASE_API || 'http://127.0.0.1:8081'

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
interface ResponseData<T = any> {
    code: number
    message: string
    data: T
}

/**
 * 统一请求方法
 */
export function request<T = any>(config: RequestConfig): Promise<ResponseData<T>> {
    const { url, method = 'GET', data, header = {}, showLoading = false, showError = true } = config

    // 显示加载动画
    if (showLoading) {
        uni.showLoading({ title: '加载中...', mask: true })
    }

    // 添加 Token
    const token = getToken()
    if (token) {
        header['Authorization'] = `Bearer ${token}`
    }

    // 设置默认 Content-Type
    if (!header['Content-Type']) {
        header['Content-Type'] = 'application/json'
    }

    return new Promise((resolve, reject) => {
        uni.request({
            url: BASE_URL + url,
            method,
            data,
            header,
            success: (res: any) => {
                if (showLoading) {
                    uni.hideLoading()
                }

                const response = res.data as ResponseData<T>
                const successCodes = [200, 0]

                if (response && successCodes.includes(response.code)) {
                    resolve(response)
                } else {
                    // 401: 未授权，跳转登录
                    if (response.code === 401) {
                        removeToken()
                        uni.showModal({
                            title: '提示',
                            content: '登录已过期，请重新登录',
                            showCancel: false,
                            success: () => {
                                uni.reLaunch({ url: '/pages/login/index' })
                            }
                        })
                    } else if (showError) {
                        uni.showToast({
                            title: response.message || '请求失败',
                            icon: 'none',
                            duration: 2000
                        })
                    }
                    reject(new Error(response.message || '请求失败'))
                }
            },
            fail: (err) => {
                if (showLoading) {
                    uni.hideLoading()
                }
                if (showError) {
                    uni.showToast({
                        title: '网络请求失败',
                        icon: 'none',
                        duration: 2000
                    })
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
