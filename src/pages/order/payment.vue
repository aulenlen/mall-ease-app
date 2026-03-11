<template>
  <PaymentView :orderNo="orderNo" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth'
import PaymentView from './components/PaymentView.vue'

const orderNo = ref('')

onLoad((query) => {
  const no = String((query as any)?.orderNo ?? '').trim()
  if (!no) return

  orderNo.value = no

  const pageUrl = buildUrl('/pages/order/payment', { orderNo: no })
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'payment', orderNo: no })
  const loginRedirectUrl = isIOSStandaloneWebApp() ? redirectUrl : pageUrl

  if (!checkLogin({ redirectUrl: loginRedirectUrl, silent: true })) return
  if (isIOSStandaloneWebApp()) {
    uni.reLaunch({ url: redirectUrl })
  }
})
</script>
