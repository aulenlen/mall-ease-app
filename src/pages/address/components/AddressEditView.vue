<template>
  <view class="address-edit-view">
    <BaseNavBar :title="isEdit ? '编辑地址' : '新增地址'" @back="handleBack" />

    <scroll-view scroll-y class="content" :show-scrollbar="false">
      <view class="content-inner">
        <BaseCard padding="32rpx" border="var(--app-border-card)" shadow="var(--app-shadow-md)">
          <view class="field">
            <text class="field-label">收货人</text>
            <BaseInput
              v-model="form.name"
              class="field-input"
              placeholder="请输入收货人姓名"
            />
          </view>

          <view class="field">
            <text class="field-label">手机号</text>
            <BaseInput
              v-model="form.phone"
              class="field-input"
              type="number"
              placeholder="请输入手机号"
              :maxlength="11"
            />
          </view>

          <view class="field">
            <text class="field-label">所在地区</text>
            <picker
              mode="multiSelector"
              :range="pickerColumns"
              :value="pickerIndexes"
              @columnchange="handleColumnChange"
              @change="handleRegionConfirm"
            >
              <view class="field-picker">
                <text :class="regionText ? 'picker-value' : 'picker-placeholder'">
                  {{ regionText || '请选择省/市/区' }}
                </text>
                <text class="picker-arrow">></text>
              </view>
            </picker>
          </view>

          <view class="field">
            <text class="field-label">详细地址</text>
            <BaseInput
              v-model="form.detail"
              class="field-input"
              placeholder="请输入详细地址（街道、门牌号等）"
            />
          </view>

          <view class="field">
            <text class="field-label">标签</text>
            <view class="label-row">
              <BaseChip
                v-for="item in ADDRESS_LABELS"
                :key="item"
                variant="outline"
                size="sm"
                :selected="!isCustomLabel && form.label === item"
                @click="selectPresetLabel(item)"
              >
                {{ item }}
              </BaseChip>
              <BaseChip
                variant="outline"
                size="sm"
                :selected="isCustomLabel"
                @click="toggleCustomLabel"
              >
                自定义
              </BaseChip>
            </view>
            <BaseInput
              v-if="isCustomLabel"
              v-model="form.label"
              class="field-input label-custom-input"
              placeholder="输入自定义标签"
              :maxlength="10"
            />
          </view>

          <view class="field field--switch">
            <text class="field-label">设为默认地址</text>
            <BasePressable :pressed-scale="0.95" @click="form.isDefault = !form.isDefault">
              <view class="switch-track" :class="{ active: form.isDefault }">
                <view class="switch-thumb" />
              </view>
            </BasePressable>
          </view>
        </BaseCard>
      </view>
    </scroll-view>

    <BaseActionBar fixed mode="glass" :safe-bottom="true">
      <BaseButton
        :loading="saving"
        :disabled="saving"
        :custom-style="{ flex: '1', height: '96rpx', borderRadius: '0' }"
        :label-style="{ letterSpacing: '0.2em', textTransform: 'uppercase' }"
        @click="handleSave"
      >
        {{ saving ? '保存中...' : '保存' }}
      </BaseButton>
    </BaseActionBar>
  </view>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, computed } from 'vue'
import BaseNavBar from '@/components/base/BaseNavBar.vue'
import BaseActionBar from '@/components/base/BaseActionBar.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseCard from '@/components/base/BaseCard.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseChip from '@/components/base/BaseChip.vue'
import BasePressable from '@/components/base/BasePressable.vue'
import { getAddressDetail, createAddress, updateAddress } from '@/api/address.api'
import { convertToAddressModel, toAddressCmd } from '@/api/address.mapper'
import { ADDRESS_LABELS } from '@/api/address.types'
import { toast, toastSuccess } from '@/utils/feedback'
import { buildUrl } from '@/utils/auth'
import { getPickerColumns, findRegionIndexes } from '@/utils/region'

const props = withDefaults(
  defineProps<{
    embed?: boolean
    addressId?: number
  }>(),
  {
    embed: false,
    addressId: 0
  }
)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'saved'): void
}>()

const isEdit = computed(() => !!props.addressId)
const saving = ref(false)

const form = reactive({
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  label: '' as string,
  isDefault: false
})

const isCustomLabel = ref(false)

const selectPresetLabel = (item: string) => {
  isCustomLabel.value = false
  form.label = form.label === item ? '' : item
}

const toggleCustomLabel = () => {
  isCustomLabel.value = !isCustomLabel.value
  form.label = ''
}

const pickerIndexes = ref([0, 0, 0])
const pickerColumns = computed(() => getPickerColumns(pickerIndexes.value[0], pickerIndexes.value[1]))
const regionText = computed(() => {
  const parts = [form.province, form.city, form.district].filter(Boolean)
  return parts.length ? parts.join(' ') : ''
})

const handleColumnChange = (e: any) => {
  const { column, value } = e.detail || {}
  const idx = [...pickerIndexes.value]
  idx[column] = value
  if (column === 0) { idx[1] = 0; idx[2] = 0 }
  else if (column === 1) { idx[2] = 0 }
  pickerIndexes.value = idx
}

const handleRegionConfirm = (e: any) => {
  const val = e.detail?.value as number[] | undefined
  if (!val || val.length < 3) return
  const cols = getPickerColumns(val[0], val[1])
  form.province = cols[0][val[0]] || ''
  form.city = cols[1][val[1]] || ''
  form.district = cols[2][val[2]] || ''
  pickerIndexes.value = [...val]
}

const handleBack = () => {
  if (props.embed) return emit('close')
  try {
    const pages = getCurrentPages?.() as any[]
    if (Array.isArray(pages) && pages.length > 1) return uni.navigateBack()
  } catch { /* ignore */ }
  uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account' }) })
}

const loadDetail = async () => {
  if (!props.addressId) return
  try {
    const res = await getAddressDetail(props.addressId)
    if (res.data) {
      const model = convertToAddressModel(res.data)
      form.name = model.name
      form.phone = model.phone
      form.province = model.province
      form.city = model.city
      form.district = model.district
      form.detail = model.detail
      form.isDefault = model.isDefault
      form.label = model.label
      isCustomLabel.value = !!model.label && !(ADDRESS_LABELS as readonly string[]).includes(model.label)
      pickerIndexes.value = findRegionIndexes(model.province, model.city, model.district)
    }
  } catch {
    toast('加载地址失败')
  }
}

const validate = (): boolean => {
  if (!form.name.trim()) { toast('请输入收货人姓名'); return false }
  if (!form.phone.trim()) { toast('请输入手机号'); return false }
  if (form.phone.trim().length !== 11) { toast('请输入正确的手机号'); return false }
  if (!form.detail.trim()) { toast('请输入详细地址'); return false }
  return true
}

const handleSave = async () => {
  if (saving.value) return
  if (!validate()) return

  saving.value = true
  try {
    const cmd = toAddressCmd(
      { ...form, id: props.addressId || undefined },
      form.isDefault
    )

    if (isEdit.value) {
      await updateAddress(cmd)
    } else {
      await createAddress(cmd)
    }

    toastSuccess(isEdit.value ? '修改成功' : '新增成功')
    emit('saved')

    if (!props.embed) {
      setTimeout(() => {
        try {
          const pages = getCurrentPages?.() as any[]
          if (Array.isArray(pages) && pages.length > 1) return uni.navigateBack()
        } catch { /* ignore */ }
        uni.reLaunch({ url: buildUrl('/pages/home/index', { tab: 'Account' }) })
      }, 300)
    }
  } catch {
    toast('保存失败，请重试')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  if (props.addressId) loadDetail()
})
</script>

<style lang="scss" scoped>
.address-edit-view {
  height: var(--app-viewport-height);
  display: flex;
  flex-direction: column;
  background: $theme-gray-50;
  overflow: hidden;
}

.content {
  flex: 1;
  height: 100%;
  min-height: 0;
}

.content-inner {
  padding: 24rpx 32rpx;
  padding-bottom: calc(240rpx + var(--app-safe-bottom));
  box-sizing: border-box;
}

.field {
  padding: 18rpx 0;
  border-bottom: 1rpx solid #e5e7eb;
}

.field--switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: none;
}

.field-label {
  display: block;
  font-size: 20rpx;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: $theme-gray-400;
  margin-bottom: 8rpx;
}

.field--switch .field-label {
  margin-bottom: 0;
}

.field-input {
  width: 100%;
}

.field-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8rpx 0;
}

.picker-value {
  font-size: 28rpx;
  color: $theme-gray-900;
}

.picker-placeholder {
  font-size: 28rpx;
  color: $theme-gray-300;
}

.picker-arrow {
  font-size: 24rpx;
  color: $theme-gray-300;
  margin-left: 12rpx;
}

.label-row {
  display: flex;
  gap: 16rpx;
  margin-top: 4rpx;
  flex-wrap: wrap;
}

.label-custom-input {
  margin-top: 12rpx;
}

.switch-track {
  width: 80rpx;
  height: 44rpx;
  border-radius: 22rpx;
  background: $theme-gray-200;
  position: relative;
  transition: background 0.2s;

  &.active {
    background: $theme-gray-900;
  }
}

.switch-thumb {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: #fff;
  position: absolute;
  top: 4rpx;
  left: 4rpx;
  transition: transform 0.2s;

  .switch-track.active & {
    transform: translateX(36rpx);
  }
}
</style>
