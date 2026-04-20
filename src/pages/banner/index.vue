<template>
  <BannerDetailView :banner-id="bannerId" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'
import BannerDetailView from './components/BannerDetailView.vue'

const bannerId = ref('')

onLoad((query) => {
  bannerId.value = String((query as any)?.id ?? '').trim()
  if (!bannerId.value || !isIOSStandaloneWebApp()) return

  uni.reLaunch({
    url: buildUrl('/pages/home/index', {
      tab: 'Home',
      overlay: 'banner',
      bannerId: bannerId.value
    })
  })
})
</script>
