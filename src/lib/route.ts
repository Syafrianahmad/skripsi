import { useEffect, useRef, useSyncExternalStore } from 'react'

export type Page = 'demo' | 'hasil'
export type Route = { page: Page; section?: string; story?: number }

export function parseRoute(hash: string): Route {
  const [path = '', section] = hash.replace(/^#/, '').split('#')
  const page: Page = path === '/hasil' ? 'hasil' : 'demo'
  const n = Number(/^story=([1-9]\d*)$/.exec(section ?? '')?.[1])
  if (Number.isSafeInteger(n)) return { page, story: n }
  return section ? { page, section } : { page }
}

export function shortStoryId(n: number): string {
  return n > 999999 ? '999999+' : String(n)
}

export function linkedStory(previous: number | undefined, next: number | undefined): number | undefined {
  return next !== undefined && next !== previous ? next : undefined
}

export function scrollTargetId(route: Route, navigated: boolean): string | undefined {
  if (route.section) return route.section
  return navigated && route.story !== undefined ? 'alat' : undefined
}

type ClickKeys = Pick<MouseEvent, 'button' | 'ctrlKey' | 'metaKey' | 'shiftKey' | 'altKey'>

export function isSamePageClick(linkHash: string, locationHash: string, e: ClickKeys): boolean {
  if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return false
  return linkHash === (locationHash || '#/')
}

export function goToSection(section?: string) {
  const target = section ? document.getElementById(section) : null
  if (!target) {
    window.scrollTo(0, 0)
    return
  }
  target.scrollIntoView()
  target.focus()
}

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '')
  const route = parseRoute(hash)
  const previous = useRef<string | null>(null)

  const { page, section, story } = route

  useEffect(() => {
    const key = `${page}#${section ?? ''}#${story ?? ''}`
    const id = scrollTargetId({ page, section, story }, previous.current !== null)
    const target = id ? document.getElementById(id) : null
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
    if (previous.current !== null && previous.current !== key) {
      ;(target ?? document.querySelector<HTMLElement>('h1'))?.focus({ preventScroll: true })
    }
    previous.current = key
  }, [page, section, story])

  return route
}
