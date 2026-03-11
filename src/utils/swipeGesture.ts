import { computed, inject, provide, readonly, ref, type ComputedRef, type InjectionKey, type Ref } from 'vue'

const fallbackTracking = readonly(ref(false)) as Readonly<Ref<boolean>>
const swipeGestureTrackingKey: InjectionKey<Readonly<Ref<boolean>>> = Symbol('swipe-gesture-tracking')

export const provideSwipeGestureTracking = (tracking: Ref<boolean>) => {
  provide(swipeGestureTrackingKey, readonly(tracking) as Readonly<Ref<boolean>>)
}

export const useSwipeGestureTracking = () => inject(swipeGestureTrackingKey, fallbackTracking)

export const useSwipeVerticalScrollEnabled = (): ComputedRef<boolean> => {
  const tracking = useSwipeGestureTracking()
  return computed(() => !tracking.value)
}
