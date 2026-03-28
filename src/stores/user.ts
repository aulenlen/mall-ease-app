import { computed, reactive, ref } from 'vue'
import { getToken, removeToken, setToken } from '@/utils/request'
import { login as apiLogin, register as apiRegister, logout as apiLogout } from '@/api/auth'
import { getCurrentMember } from '@/api/user.api'
import type { MemberProfileModel } from '@/api/user.mapper'
import { useCartStore } from '@/stores/cart'
import type { MemberLoginReqVO, MemberRegisterReqVO } from '@/api/auth.types'
import { onAuthExpired } from '@/utils/authEvents'

interface UserState {
  token: string | null
  userInfo: MemberProfileModel | null
}

const state = reactive<UserState>({
  token: getToken(),
  userInfo: uni.getStorageSync('userInfo') || null
})

const loading = ref(false)
const cart = useCartStore()

const isLoggedIn = computed(() => !!state.token)
const userId = computed(() => state.userInfo?.id ?? null)
const nickname = computed(() => state.userInfo?.nickname || state.userInfo?.username || null)

const clearSession = () => {
  removeToken()
  state.token = null
  state.userInfo = null
  uni.removeStorageSync('userInfo')
  cart.resetForGuestSession()
}

onAuthExpired(() => {
  clearSession()
})

/**
 * 设置用户信息
 */
const setUserInfo = (info: MemberProfileModel) => {
  state.userInfo = info
  uni.setStorageSync('userInfo', info)
}

/**
 * 获取当前用户信息
 */
const fetchUserInfo = async () => {
  if (!state.token) return null
  try {
    const res = await getCurrentMember()
    const userInfo = res.data
    if (userInfo) {
      setUserInfo(userInfo)
      return userInfo
    }
  } catch {
    // 静默失败
  }
  return null
}

/**
 * 登录
 */
const login = async (data: MemberLoginReqVO) => {
  loading.value = true
  try {
    const res = await apiLogin(data)
    const token = res.data?.token
    if (token) {
      setToken(token)
      state.token = token
      // 登录成功后获取用户信息
      await fetchUserInfo()
      if (!state.token) {
        return { success: false, message: '登录状态已失效，请重试' }
      }
      await cart.mergeGuestCartAfterLogin(state.userInfo?.id ?? null)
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
const register = async (data: MemberRegisterReqVO) => {
  loading.value = true
  try {
    const res = await apiRegister(data)
    const token = res.data?.token
    if (token) {
      setToken(token)
      state.token = token
      // 注册成功后获取用户信息
      await fetchUserInfo()
      await cart.mergeGuestCartAfterLogin(state.userInfo?.id ?? null)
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
    clearSession()
  }
}

export function useUserStore() {
  return {
    token: computed(() => state.token),
    userInfo: computed(() => state.userInfo),
    userId,
    nickname,
    isLoggedIn,
    loading: computed(() => loading.value),
    login,
    register,
    logout,
    fetchUserInfo
  }
}
