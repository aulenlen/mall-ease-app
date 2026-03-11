<template>
  <AddressEditView :addressId="addressId" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { buildUrl, checkLogin, isIOSStandaloneWebApp } from '@/utils/auth'
import AddressEditView from './components/AddressEditView.vue'

const addressId = ref(0)

onLoad((query) => {
  const id = Number((query as any)?.id ?? 0)
  addressId.value = id

  const pageUrl = buildUrl('/pages/address/edit', { id: id || '' })
  const redirectUrl = buildUrl('/pages/home/index', { tab: 'Account', overlay: 'address-edit', id: id || '' })
  const loginRedirectUrl = isIOSStandaloneWebApp() ? redirectUrl : pageUrl

  if (!checkLogin({ redirectUrl: loginRedirectUrl, silent: true })) return

  if (isIOSStandaloneWebApp()) {
    uni.reLaunch({ url: redirectUrl })
  }
})
</script>
