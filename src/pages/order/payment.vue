<template>
  <PaymentView :orderNo="orderNo" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'
import PaymentView from './components/PaymentView.vue'

const orderNo = ref('')

onLoad((query) => {
  const no = String((query as any)?.orderNo ?? '').trim()
  if (!no) return

  orderNo.value = no

  if (!isIOSStandaloneWebApp()) return
  uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo: no }) })
})
</script>
