import { computed, reactive } from 'vue'

type AuthOverlayMode = 'login' | 'register'

interface AuthOverlayState {
  visible: boolean
  mode: AuthOverlayMode
  redirect: string
}

const state = reactive<AuthOverlayState>({
  visible: false,
  mode: 'login',
  redirect: '/pages/home/index'
})

const open = (mode: AuthOverlayMode, redirect?: string) => {
  state.mode = mode
  state.redirect = String(redirect || state.redirect || '/pages/home/index').trim() || '/pages/home/index'
  state.visible = true
}

const close = () => {
  state.visible = false
}

export function useAuthOverlayStore() {
  return {
    visible: computed(() => state.visible),
    mode: computed(() => state.mode),
    redirect: computed(() => state.redirect),
    openLogin: (redirect?: string) => open('login', redirect),
    openRegister: (redirect?: string) => open('register', redirect),
    close
  }
}

