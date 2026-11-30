import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

export interface Entry {
  name: string
  params?: any
  k: number
}
interface NavCtx {
  top: Entry
  stack: Entry[]
  dir: 'push' | 'back' | 'tab'
  push: (name: string, params?: any) => void
  replace: (name: string, params?: any) => void
  back: () => void
  /** Pop until an entry with this name is on top (or reset to it). */
  popTo: (name: string, params?: any) => void
  reset: (name: string, params?: any) => void
  canBack: boolean
}
const Ctx = createContext<NavCtx>(null as any)
export const useNav = () => useContext(Ctx)
let counter = 1
const mk = (name: string, params?: any): Entry => ({ name, params, k: counter++ })

export function NavProvider({ children, initial }: { children: ReactNode; initial: string }) {
  const [state, setState] = useState<{ stack: Entry[]; dir: NavCtx['dir'] }>({ stack: [mk(initial)], dir: 'tab' })
  const push = useCallback((name: string, params?: any) => setState((s) => ({ stack: [...s.stack, mk(name, params)], dir: 'push' })), [])
  const replace = useCallback((name: string, params?: any) => setState((s) => ({ stack: [...s.stack.slice(0, -1), mk(name, params)], dir: 'push' })), [])
  const back = useCallback(() => setState((s) => (s.stack.length > 1 ? { stack: s.stack.slice(0, -1), dir: 'back' } : s)), [])
  const popTo = useCallback(
    (name: string, params?: any) =>
      setState((s) => {
        const i = [...s.stack].map((e) => e.name).lastIndexOf(name)
        if (i >= 0 && params === undefined) return { stack: s.stack.slice(0, i + 1), dir: 'back' }
        return { stack: [mk(name, params)], dir: 'back' }
      }),
    [],
  )
  const reset = useCallback((name: string, params?: any) => setState({ stack: [mk(name, params)], dir: 'tab' }), [])
  const top = state.stack[state.stack.length - 1]
  return <Ctx.Provider value={{ top, stack: state.stack, dir: state.dir, push, replace, back, popTo, reset, canBack: state.stack.length > 1 }}>{children}</Ctx.Provider>
}

/** Screens that keep the bottom navigation visible. */
export const NAV_SCREENS = new Set([
  'home', 'routes', 'rides', 'notifications', 'profile',
  'routeExplore', 'routeMap', 'booking', 'savedLocations', 'paymentHistory', 'settings', 'editProfile', 'notifDetail', 'info', 'refund',
])
export const TAB_OF: Record<string, string> = {
  home: 'home', routes: 'routes', routeExplore: 'routes', routeMap: 'routes',
  rides: 'rides', booking: 'rides', refund: 'rides',
  notifications: 'notifications', notifDetail: 'notifications',
  profile: 'profile', savedLocations: 'profile', paymentHistory: 'profile', settings: 'profile', editProfile: 'profile', info: 'profile',
}
