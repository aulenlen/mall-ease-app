<template>
  <OrderListView :initialTab="initialTab" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth'
import { isOrderTabKey, type OrderTabKey } from '@/api/order.mapper'
import OrderListView from './components/OrderListView.vue'

const initialTab = ref<OrderTabKey>('all')

onLoad((query) => {
  const orderTab = String((query as any)?.orderTab ?? '').trim()
  if (isOrderTabKey(orderTab)) initialTab.value = orderTab

  const pageUrl = buildUrl('/pages/order/list', { orderTab: initialTab.value })
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderTab: initialTab.value })
  const loginRedirectUrl = isIOSStandaloneWebApp() ? redirectUrl : pageUrl

  if (!checkLogin({ redirectUrl: loginRedirectUrl, silent: true })) return
  if (isIOSStandaloneWebApp()) {
    uni.reLaunch({ url: redirectUrl })
  }
})
</script>

