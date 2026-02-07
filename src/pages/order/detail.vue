<template>
  <OrderDetailView :orderNo="orderNo" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'
import OrderDetailView from './components/OrderDetailView.vue'

const orderNo = ref('')

onLoad((query) => {
  const no = String((query as any)?.orderNo ?? '').trim()
  if (!no) return

  orderNo.value = no

  if (!isIOSStandaloneWebApp()) return
  uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderNo: no }) })
})
</script>
