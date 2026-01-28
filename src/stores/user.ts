import { computed, reactive, ref } from 'vue'
import { getToken, removeToken, setToken } from '@/utils/request'
import { login as apiLogin, register as apiRegister, logout as apiLogout } from '@/api/auth'
import type { LoginCmd, MemberRegisterCmd } from '@/api/auth.types'

interface UserState {
  token: string | null
  userId: number | null
  nickname: string | null
}

const state = reactive<UserState>({
  token: getToken(),
  userId: uni.getStorageSync('userId') || null,
  nickname: uni.getStorageSync('nickname') || null
})

const loading = ref(false)

const isLoggedIn = computed(() => !!state.token)

const loginWithToken = (token: string, userId?: number, nickname?: string) => {
  const t = String(token || '').trim()
  if (!t) return

  setToken(t)
  state.token = t

  if (userId) {
    state.userId = userId
    uni.setStorageSync('userId', userId)
  }
  if (nickname) {
    state.nickname = nickname
    uni.setStorageSync('nickname', nickname)
  }
}

/**
 * 登录
 */
const login = async (data: LoginCmd) => {
  loading.value = true
  try {
    const res = await apiLogin(data)
    const token = res.data?.token
    if (token) {
      // 后端可能在响应中返回 userId，根据实际情况调整
      const userId = res.data?.userId ? Number(res.data.userId) : undefined
      const nickname = res.data?.nickname
      loginWithToken(token, userId, nickname)
      return { success: true }
    }
    return { success: false, message: '登录失败：未获取到 Token' }
  } catch (err: any) {
    return { success: false, message: err?.message || '登录失败' }
  } finally {
    loading.value = false
  }
}

/**
 * 注册（注册成功后自动登录）
 */
const register = async (data: MemberRegisterCmd) => {
  loading.value = true
  try {
    const res = await apiRegister(data)
    const token = res.data?.token
    if (token) {
      const userId = res.data?.userId ? Number(res.data.userId) : undefined
      const nickname = data.nickname || data.username
      loginWithToken(token, userId, nickname)
      return { success: true }
    }
    return { success: false, message: '注册失败：未获取到 Token' }
  } catch (err: any) {
    return { success: false, message: err?.message || '注册失败' }
  } finally {
    loading.value = false
  }
}

/**
 * 退出登录
 */
const logout = async () => {
  try {
    if (state.token) {
      await apiLogout().catch(() => {})
    }
  } finally {
    removeToken()
    state.token = null
    state.userId = null
    state.nickname = null
    uni.removeStorageSync('userId')
    uni.removeStorageSync('nickname')
  }
}

export function useUserStore() {
  return {
    token: computed(() => state.token),
    userId: computed(() => state.userId),
    nickname: computed(() => state.nickname),
    isLoggedIn,
    loading: computed(() => loading.value),
    login,
    register,
    loginWithToken,
    logout
  }
}