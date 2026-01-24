import { computed, reactive } from 'vue'
import type { ProductDetail } from '@/api/product.types'
import { extractSpecOptions, findMatchingSku } from '@/api/product.api'

export interface CartItem {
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

const clampQty = (qty?: number) => {
  const n = Number(qty ?? 1)
  if (!Number.isFinite(n)) return 1
  return Math.max(1, Math.min(99, Math.floor(n)))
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

const state = reactive({
  items: safeLoad() as CartItem[]
})

const persist = () => safeSave(state.items)

const addItem = (input: AddCartItemInput) => {
  const spuId = Number(input.spuId)
  if (!spuId) return

  const qty = clampQty(input.qty)
  const skuId = input.skuId ? Number(input.skuId) : undefined
  const spec = String(input.spec ?? '').trim()
  const size = String(input.size ?? '').trim()
  const key = buildKey(spuId, spec, size, skuId)

  const existing = state.items.find((i) => i.key === key)
  if (existing) {
    existing.qty = clampQty(existing.qty + qty)
    existing.selected = true
  } else {
    state.items.unshift({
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
    })
  }

  persist()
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
      (g) => g.name.includes('颜色') || g.name.includes('材质') || g.name.toLowerCase().includes('color')
    )
    const sizeGroup = groups.find(
      (g) =>
        g.name.includes('尺寸') ||
        g.name.includes('尺码') ||
        g.name.includes('规格') ||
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

const removeItem = (key: string) => {
  const idx = state.items.findIndex((i) => i.key === key)
  if (idx < 0) return
  state.items.splice(idx, 1)
  persist()
}

const setQty = (key: string, qty: number) => {
  const item = state.items.find((i) => i.key === key)
  if (!item) return
  item.qty = clampQty(qty)
  persist()
}

const incQty = (key: string) => {
  const item = state.items.find((i) => i.key === key)
  if (!item) return
  item.qty = clampQty(item.qty + 1)
  persist()
}

const decQty = (key: string) => {
  const item = state.items.find((i) => i.key === key)
  if (!item) return
  item.qty = clampQty(item.qty - 1)
  persist()
}

const toggleSelected = (key: string) => {
  const item = state.items.find((i) => i.key === key)
  if (!item) return
  item.selected = !item.selected
  persist()
}

const setAllSelected = (selected: boolean) => {
  for (const item of state.items) item.selected = selected
  persist()
}

const clear = () => {
  state.items.splice(0, state.items.length)
  persist()
}

const items = computed(() => state.items)
const totalItems = computed(() => state.items.reduce((sum, i) => sum + (Number(i.qty) || 0), 0))
const selectedItems = computed(() => state.items.filter((i) => i.selected))
const selectedCount = computed(() => selectedItems.value.reduce((sum, i) => sum + (Number(i.qty) || 0), 0))
const selectedTotal = computed(() => selectedItems.value.reduce((sum, i) => sum + i.price * i.qty, 0))
const allSelected = computed(() => state.items.length > 0 && state.items.every((i) => i.selected))

export function useCartStore() {
  return {
    items,
    totalItems,
    selectedItems,
    selectedCount,
    selectedTotal,
    allSelected,
    addItem,
    addFromProductCard,
    addFromProductDetail,
    removeItem,
    setQty,
    incQty,
    decQty,
    toggleSelected,
    setAllSelected,
    clear
  }
}
