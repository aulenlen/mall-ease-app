<template>
  <AddressListView :mode="mode" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth'
import AddressListView from './components/AddressListView.vue'

const mode = ref<'manage' | 'select'>('manage')

onLoad((query) => {
  const m = String((query as any)?.mode ?? '').trim()
  if (m === 'select') mode.value = 'select'

  const pageUrl = buildUrl('/pages/address/list', { mode: mode.value })
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-list', mode: mode.value })
  const loginRedirectUrl = isIOSStandaloneWebApp() ? redirectUrl : pageUrl

  if (!checkLogin({ redirectUrl: loginRedirectUrl, silent: true })) return
  if (isIOSStandaloneWebApp()) {
    uni.reLaunch({ url: redirectUrl })
  }
})
</script>
