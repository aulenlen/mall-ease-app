<template>
  <FlashSaleMainView />
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'
import FlashSaleMainView from './components/FlashSaleMainView.vue'

onLoad((query) => {
  const sessionId = String((query as any)?.sessionId ?? '').trim()
  if (!isIOSStandaloneWebApp()) return

  uni.reLaunch({
    url: buildUrl('/pages/home/index', {
      tab: 'Home',
      overlay: 'flash',
      sessionId
    })
  })
})
</script>
