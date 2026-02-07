<template>
  <OrderListView :initialTab="initialTab" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp } from '@/utils/auth'
import { isOrderTabKey, type OrderTabKey } from '@/api/order.mapper'
import OrderListView from './components/OrderListView.vue'

const initialTab = ref<OrderTabKey>('all')

onLoad((query) => {
  const orderTab = String((query as any)?.orderTab ?? '').trim()
  if (isOrderTabKey(orderTab)) initialTab.value = orderTab

  if (!isIOSStandaloneWebApp()) return
  uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account', overlay: 'orders', orderTab: initialTab.value }) })
})
</script>

