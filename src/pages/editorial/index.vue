<template>
  <EditorialDetailView :editorial-id="editorialId" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'
import EditorialDetailView from './components/EditorialDetailView.vue'

const editorialId = ref('')

onLoad((query) => {
  editorialId.value = String((query as any)?.id ?? '').trim()
  if (!editorialId.value || !isIOSStandaloneWebApp()) return

  uni.reLaunch({
    url: buildUrl('/pages/home/index', {
      tab: 'Home',
      overlay: 'editorial',
      editorialId: editorialId.value
    })
  })
})
</script>
