import { useSyncExternalStore } from 'react'

/** 좁은 화면 또는 터치 기기(태블릿·폰) */
export const MOBILE_MEDIA_QUERY = '(max-width: 767px)'
const TOUCH_QUERY = '(hover: none) and (pointer: coarse)'

export function getIsMobileViewport(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia(MOBILE_MEDIA_QUERY).matches) return true
  return window.matchMedia(TOUCH_QUERY).matches
}

function subscribe(onStoreChange: () => void): () => void {
  const mqNarrow = window.matchMedia(MOBILE_MEDIA_QUERY)
  const mqTouch = window.matchMedia(TOUCH_QUERY)
  const onChange = () => onStoreChange()
  mqNarrow.addEventListener('change', onChange)
  mqTouch.addEventListener('change', onChange)
  return () => {
    mqNarrow.removeEventListener('change', onChange)
    mqTouch.removeEventListener('change', onChange)
  }
}

function getSnapshot(): boolean {
  return getIsMobileViewport()
}

function getServerSnapshot(): boolean {
  return false
}

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
