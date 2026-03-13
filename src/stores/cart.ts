import { computed, reactive, ref } from 'vue'
import type { ProductDetail } from '@/api/product.types'
import { extractSpecOptions, findMatchingSku } from '@/api/product.api'
import * as cartApi from '@/api/cart.api'
import type { CartItemVO } from '@/api/cart.types'

export interface CartItem {
  id?: number
  key: string
  spuId: number
  skuId?: number
  name: string
  pic: string
  price: number
  spec: string
  size: string
  qty: number
  selected: boolean
}

export interface AddCartItemInput {
  spuId: number
  skuId?: number
  name: string
  pic: string
  price: number
  spec?: string
  size?: string
  qty?: number
}

export interface ProductCardLike {
  spuId: number
  name: string
  pic: string
  minPrice: number
}

const STORAGE_KEY = 'mall-ease-cart-v1'
const OWNER_STORAGE_KEY = 'mall-ease-cart-owner-v1'

const normalizeOwner = (value?: string | number | null) => {
  const raw = String(value ?? '').trim()
  return raw || 'guest'
}

const clampQty = (qty?: number) => {
  const n = Number(qty ?? 1)
  if (!Number.isFinite(n)) return 1
  return Math.max(1, Math.floor(n))
}

const buildKey = (spuId: number, spec: string, size: string, skuId?: number) => {
  const skuPart = skuId ? String(skuId) : ''
  return `${spuId}|${skuPart}|${spec.trim()}|${size.trim()}`
}

const safeLoad = (): CartItem[] => {
  try {
    const raw = uni.getStorageSync(STORAGE_KEY)
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!Array.isArray(data)) return []

    const items: CartItem[] = []
    for (const it of data) {
      const spuId = Number(it?.spuId)
      if (!spuId) continue
      const skuId = it?.skuId ? Number(it.skuId) : undefined
      const spec = String(it?.spec ?? '').trim()
      const size = String(it?.size ?? '').trim()

      items.push({
        id: it?.id ? Number(it.id) : undefined,
        key: String(it?.key ?? buildKey(spuId, spec, size, skuId)),
        spuId,
        skuId,
        name: String(it?.name ?? ''),
        pic: String(it?.pic ?? ''),
        price: Number(it?.price ?? 0),
        spec,
        size,
        qty: clampQty(it?.qty),
        selected: Boolean(it?.selected ?? true)
      })
    }
    return items
  } catch {
    return []
  }
}

const safeSave = (items: CartItem[]) => {
  try {
    uni.setStorageSync(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // ignore
  }
}

const safeLoadOwner = () => {
  try {
    return normalizeOwner(uni.getStorageSync(OWNER_STORAGE_KEY))
  } catch {
    return 'guest'
  }
}

const safeSaveOwner = (owner: string) => {
  try {
    uni.setStorageSync(OWNER_STORAGE_KEY, normalizeOwner(owner))
  } catch {
    // ignore
  }
}

const initialItems = safeLoad()

const state = reactive({
  items: initialItems as CartItem[],
  syncing: false,
  owner: safeLoadOwner(),
  total: initialItems.length,
  checkedAmount: initialItems.filter((item) => item.selected).reduce((sum, item) => sum + item.price * item.qty, 0)
})

const loading = ref(false)

const persist = () => {
  safeSave(state.items)
  safeSaveOwner(state.owner)
}

const getUserId = (): number | null => {
  const userInfo = uni.getStorageSync('userInfo')
  return userInfo?.id || null
}

const setOwner = (owner: string | number | null | undefined) => {
  state.owner = normalizeOwner(owner)
}

const parseSkuAttrs = (skuAttrs?: string): { spec: string; size: string } => {
  if (!skuAttrs) return { spec: '', size: '' }

  try {
    const parsed = JSON.parse(skuAttrs)
    if (Array.isArray(parsed)) {
      let spec = ''
      let size = ''
      for (const item of parsed) {
        const name = item.attrName || ''
        const value = item.attrValue || ''
        if (name.includes('颜色') || name.includes('色') || name.toLowerCase().includes('color')) {
          spec = value
        } else if (
          name.includes('尺寸') ||
          name.includes('尺码') ||
          name.includes('规格') ||
          name.toLowerCase().includes('size')
        ) {
          size = value
        }
      }
      return { spec, size }
    }
  } catch {

  }

  const spec = skuAttrs.split(';')[0]?.split(':')[1] || ''
  const size = skuAttrs.split(';')[1]?.split(':')[1] || ''
  return { spec, size }
}

const convertServerItem = (item: CartItemVO): CartItem => {
  const { spec, size } = parseSkuAttrs(item.skuAttrs)
  return {
    id: item.id,
    key: buildKey(item.spuId, spec, size, item.skuId),
    spuId: item.spuId,
    skuId: item.skuId,
    name: item.spuName,
    pic: item.skuPic,
    price: item.currentPrice || item.price,
    spec,
    size,
    qty: item.quantity,
    selected: item.checked === 1
  }
}

const getPendingLocalItems = () => state.items.filter((item) => !item.id)
const getLoadedSelectedAmount = () =>
  state.items.filter((item) => item.selected).reduce((sum, item) => sum + item.price * item.qty, 0)
const patchCheckedAmount = (delta: number) => {
  const next = Number(state.checkedAmount || 0) + Number(delta || 0)
  state.checkedAmount = Math.max(0, Number.isFinite(next) ? next : 0)
}
const getPageSlice = (items: CartItem[], pageNum: number, pageSize: number) => {
  const safePageNum = Math.max(1, Math.floor(pageNum || 1))
  const safePageSize = Math.max(1, Math.floor(pageSize || 20))
  const start = (safePageNum - 1) * safePageSize
  return items.slice(start, start + safePageSize)
}

/**
 * 从后端同步购物车
 */
const syncFromServer = async (options?: {
  userId?: number | null
  preservePending?: boolean
  pageNum?: number
  pageSize?: number
}) => {
  const pageNum = Math.max(1, Math.floor(options?.pageNum || 1))
  const pageSize = Math.max(1, Math.floor(options?.pageSize || 20))
  const userId = options?.userId ?? getUserId()
  if (!userId) {
    state.total = state.items.length
    state.checkedAmount = getLoadedSelectedAmount()
    return {
      list: getPageSlice(state.items, pageNum, pageSize),
      total: state.total
    }
  }

  state.syncing = true
  try {
    const res = await cartApi.getCartList({ pageNum, pageSize })
    const page = res.data?.page
    const serverItems = (page?.list || []).map(convertServerItem)
    const preservePending = pageNum === 1 ? options?.preservePending ?? true : false
    const serverKeys = new Set(serverItems.map((item) => item.key))
    const pendingLocalItems = preservePending
      ? getPendingLocalItems().filter((item) => !serverKeys.has(item.key))
      : []
    const pageItems = [...pendingLocalItems, ...serverItems]

    if (pageNum === 1) {
      state.items = pageItems
    } else if (pageItems.length) {
      const loadedKeys = new Set(state.items.map((item) => item.key))
      state.items = [...state.items, ...pageItems.filter((item) => !loadedKeys.has(item.key))]
    }
    state.total = Number(page?.total ?? 0) + pendingLocalItems.length
    state.checkedAmount = Number(res.data?.summary?.checkedAmount ?? getLoadedSelectedAmount())
    setOwner(userId)
    persist()
    return {
      list: pageItems,
      total: state.total
    }
  } catch {
    state.checkedAmount = getLoadedSelectedAmount()
    return {
      list: getPageSlice(state.items, pageNum, pageSize),
      total: state.total
    }
  } finally {
    state.syncing = false
  }
}

const mergeGuestCartAfterLogin = async (userIdArg?: number | null) => {
  const userId = userIdArg ?? getUserId()
  if (!userId) return

  const nextOwner = normalizeOwner(userId)
  if (state.owner !== 'guest' && state.owner !== nextOwner) {
    state.items = []
    state.total = 0
    state.checkedAmount = 0
    setOwner(nextOwner)
    persist()
    await syncFromServer({ userId, preservePending: false })
    return
  }

  const mergeableItems =
    state.owner === 'guest' ? state.items.filter((item) => !item.id && item.skuId && item.qty > 0) : []

  if (mergeableItems.length) {
    await Promise.allSettled(
      mergeableItems.map((item) =>
        cartApi.addToCart({
          skuId: Number(item.skuId),
          quantity: clampQty(item.qty)
        })
      )
    )
  }

  await syncFromServer({ userId, preservePending: true })
  setOwner(nextOwner)
  persist()
}

const resetForGuestSession = () => {
  state.items = []
  state.total = 0
  state.checkedAmount = 0
  setOwner('guest')
  persist()
}

const addItem = async (input: AddCartItemInput) => {
  const spuId = Number(input.spuId)
  if (!spuId) return

  const qty = clampQty(input.qty)
  const skuId = input.skuId ? Number(input.skuId) : undefined
  const spec = String(input.spec ?? '').trim()
  const size = String(input.size ?? '').trim()
  const key = buildKey(spuId, spec, size, skuId)

  // 本地更新
  let item = state.items.find((i) => i.key === key)
  if (item) {
    const wasSelected = item.selected
    item.qty = clampQty(item.qty + qty)
    item.selected = true
    if (wasSelected) patchCheckedAmount(item.price * qty)
    else patchCheckedAmount(item.price * item.qty)
  } else {
    item = {
      key,
      spuId,
      skuId,
      name: input.name,
      pic: input.pic,
      price: Number(input.price ?? 0),
      spec,
      size,
      qty,
      selected: true
    }
    state.items.unshift(item)
    state.total += 1
    patchCheckedAmount(item.price * item.qty)
  }
  setOwner(getUserId() ?? 'guest')
  persist()

  const userId = getUserId()
  if (userId && skuId) {
    try {
      const res = await cartApi.addToCart({ skuId, quantity: qty })
      if (res.data && !item.id) {
        item.id = res.data
        persist()
      }
    } catch {
      // 静默失败
    }
  }
}

const addFromProductDetail = (payload: { product: ProductDetail; spec: string; size: string; qty: number }) => {
  const spuId = Number(payload.product?.id)
  if (!spuId) return

  const specValue = String(payload.spec ?? '').trim()
  const sizeValue = String(payload.size ?? '').trim()

  let skuId: number | undefined
  let price = Number(payload.product?.price ?? 0)
  let pic = payload.product?.images?.[0] ?? ''

  const skuList = payload.product?.skuList ?? []
  if (skuList.length) {
    const groups = extractSpecOptions(skuList)
    const colorGroup = groups.find(
      (g) => g.name.includes('\u989c\u8272') || g.name.includes('\u8272') || g.name.toLowerCase().includes('color')
    )
    const sizeGroup = groups.find(
      (g) =>
        g.name.includes('\u5c3a\u5bf8') ||
        g.name.includes('\u5c3a\u7801') ||
        g.name.includes('\u89c4\u683c') ||
        g.name.toLowerCase().includes('size')
    )

    const selected: Record<string, string> = {}
    if (colorGroup?.name && specValue) selected[colorGroup.name] = specValue
    if (sizeGroup?.name && sizeValue) selected[sizeGroup.name] = sizeValue

    const matched = findMatchingSku(skuList, selected)
    if (matched?.basic?.id) skuId = Number(matched.basic.id)
    if (typeof matched?.price?.price === 'number') price = matched.price.price
    if (matched?.basic?.pic) pic = matched.basic.pic
  }

  addItem({
    spuId,
    skuId,
    name: payload.product?.name ?? '',
    pic,
    price,
    spec: specValue,
    size: sizeValue,
    qty: payload.qty
  })
}

const addFromProductCard = (product: ProductCardLike, qty: number = 1) => {
  const spuId = Number(product?.spuId)
  if (!spuId) return

  addItem({
    spuId,
    name: product.name,
    pic: product.pic,
    price: Number(product.minPrice ?? 0),
    qty
  })
}

const removeItem = async (key: string) => {
  const idx = state.items.findIndex((i) => i.key === key)
  if (idx < 0) return false

  const item = state.items[idx]
  const rollbackItem = { ...item }
  if (item.selected) patchCheckedAmount(-item.price * item.qty)
  state.items.splice(idx, 1)
  state.total = Math.max(0, state.total - 1)
  persist()

  if (item.id) {
    try {
      await cartApi.deleteCartItem(item.id)
    } catch {
      state.items.splice(idx, 0, rollbackItem)
      state.total += 1
      if (rollbackItem.selected) patchCheckedAmount(rollbackItem.price * rollbackItem.qty)
      persist()
      return false
    }
  }

  return true
}
const setQty = async (key: string, qty: number) => {
  const item = state.items.find((i) => i.key === key)
  if (!item) return false

  const prevQty = item.qty
  const prevCheckedAmount = state.checkedAmount
  item.qty = clampQty(qty)
  if (item.selected) patchCheckedAmount(item.price * (item.qty - prevQty))
  persist()

  if (item.id && item.skuId) {
    try {
      const res = await cartApi.updateCartQuantity({ id: item.id, skuId: item.skuId, quantity: item.qty })
      state.checkedAmount = Number(res.data?.checkedAmount ?? state.checkedAmount)
    } catch {
      item.qty = prevQty
      state.checkedAmount = prevCheckedAmount
      persist()
      return false
    }
  }

  return true
}
const incQty = (key: string) => {
  const item = state.items.find((i) => i.key === key)
  if (!item) return
  setQty(key, item.qty + 1)
}

const decQty = (key: string) => {
  const item = state.items.find((i) => i.key === key)
  if (!item) return
  setQty(key, item.qty - 1)
}

const toggleSelected = async (key: string) => {
  const item = state.items.find((i) => i.key === key)
  if (!item) return

  item.selected = !item.selected
  patchCheckedAmount(item.selected ? item.price * item.qty : -item.price * item.qty)
  persist()

  if (item.id) {
    try {
      const res = await cartApi.updateCartChecked({ ids: [item.id], checked: item.selected ? 1 : 0 })
      state.checkedAmount = Number(res.data?.checkedAmount ?? state.checkedAmount)
    } catch {
      // 静默失败
    }
  }
}

const setAllSelected = async (selected: boolean) => {
  for (const item of state.items) item.selected = selected
  persist()

  const userId = getUserId()
  if (userId) {
    try {
      const res = await cartApi.updateCartCheckedAll(selected ? 1 : 0)
      state.checkedAmount = Number(res.data?.checkedAmount ?? state.checkedAmount)
    } catch {
      // 静默失败
    }
  }
}

const clear = async () => {
  state.items.splice(0, state.items.length)
  state.total = 0
  state.checkedAmount = 0
  persist()

  const userId = getUserId()
  if (userId) {
    try {
      await cartApi.clearCart()
    } catch {
      // 静默失败
    }
  }
}

const removeSelected = async () => {
  const keys = state.items.filter((i) => i.selected).map((i) => i.key)
  for (const key of keys) {
    await removeItem(key)
  }
}

const items = computed(() => state.items)
const totalItems = computed(() => state.total)
const selectedItems = computed(() => state.items.filter((i) => i.selected))
const selectedCount = computed(() => selectedItems.value.reduce((sum, i) => sum + (Number(i.qty) || 0), 0))
const selectedTotal = computed(() => {
  const userId = getUserId()
  return userId ? Number(state.checkedAmount || 0) : getLoadedSelectedAmount()
})
const allSelected = computed(() => state.items.length > 0 && state.items.every((i) => i.selected))
const syncing = computed(() => state.syncing)

export function useCartStore() {
  return {
    items,
    totalItems,
    selectedItems,
    selectedCount,
    selectedTotal,
    allSelected,
    syncing,
    loading: computed(() => loading.value),
    syncFromServer,
    mergeGuestCartAfterLogin,
    addItem,
    addFromProductCard,
    addFromProductDetail,
    removeItem,
    setQty,
    incQty,
    decQty,
    toggleSelected,
    setAllSelected,
    removeSelected,
    clear,
    resetForGuestSession
  }
}
