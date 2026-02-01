<template>
  <CheckoutView />
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'
import CheckoutView from './components/CheckoutView.vue'

onLoad(() => {
  if (!isIOSStandaloneWebApp()) return
  uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Cart', overlay: 'checkout' }) })
})
</script>

