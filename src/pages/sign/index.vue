<template>
  <SignInView />
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth'
import SignInView from './components/SignInView.vue'

onLoad(() => {
  const pageUrl = '/pages/sign/index'
  const overlayUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'sign' })
  const redirectUrl = isIOSStandaloneWebApp() ? overlayUrl : pageUrl

  if (!checkLogin({ redirectUrl, silent: true })) return

  if (isIOSStandaloneWebApp()) {
    uni.reLaunch({ url: overlayUrl })
  }
})
</script>
