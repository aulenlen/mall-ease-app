<template>
  <AddressListView :mode="mode" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, isIOSStandaloneWebApp, checkLogin } from '@/utils/auth'
import AddressListView from './components/AddressListView.vue'

const mode = ref<'manage' | 'select'>('manage')

onLoad((query) => {
  const m = String((query as any)?.mode ?? '').trim()
  if (m === 'select') mode.value = 'select'

  const isStandalone = isIOSStandaloneWebApp()
  const redirectUrl = isStandalone
    ? buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-list', mode: mode.value })
    : buildUrl('/pages/address/list', { mode: mode.value })
  if (!checkLogin({ redirectUrl, silent: true })) return

  if (isStandalone) {
    uni.reLaunch({
      url: buildUrl('/pages/home/index', {
        tab: 'Account',
        overlay: 'address-list',
        mode: mode.value
      })
    })
  }
})
</script>
