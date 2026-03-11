<template>
  <CheckoutView />
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth'
import CheckoutView from './components/CheckoutView.vue'

onLoad(() => {
  const pageUrl = '/pages/order/checkout'
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Cart', overlay: 'checkout' })
  const loginRedirectUrl = isIOSStandaloneWebApp() ? redirectUrl : pageUrl

  if (!checkLogin({ redirectUrl: loginRedirectUrl, silent: true })) return

  if (isIOSStandaloneWebApp()) {
    uni.reLaunch({ url: redirectUrl })
  }
})
</script>
