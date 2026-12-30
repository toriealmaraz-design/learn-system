import { shouldDisableAppWorker } from './expansion/pwa-context'
import { registerSW } from 'virtual:pwa-register'

/** Service worker registration with a polite update notice instead of a forced reload. */

type Listener = (needRefresh: boolean) => void

let initialised = false
let needRefresh = false
const listeners = new Set<Listener>()
let updateServiceWorker: ((reloadPage?: boolean) => Promise<void>) | null = null

function emit() {
  for (const listener of listeners) listener(needRefresh)
}

export function initPwa(): void {
  if (initialised) return
  initialised = true
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return

  if (shouldDisableAppWorker(import.meta.env.PROD, window.location.hostname, window.self !== window.top, window.location.search)) {
    void navigator.serviceWorker.getRegistrations().then(registrations => Promise.all(registrations.filter(registration => {
      const worker = registration.active ?? registration.waiting ?? registration.installing
      return worker && new URL(worker.scriptURL).pathname === '/sw.js'
    }).map(registration => registration.unregister()))).catch(() => {})
    return
  }

  const update = registerSW({
    immediate: true,
    onNeedRefresh() {
      needRefresh = true
      emit()
      // Apply the new service worker at once so a stale cached app shell
      // cannot block the home page from loading after a deploy.
      void update(true)
    },
    onOfflineReady() {
      // Nothing to announce: the app simply keeps working offline.
    },
  })
  updateServiceWorker = async (reloadPage?: boolean) => {
    await update(reloadPage)
  }
}

export function subscribeToUpdate(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getUpdateState(): boolean {
  return needRefresh
}

/** Applies the waiting update and reloads. Only called from the update notice button. */
export async function applyUpdate(): Promise<void> {
  if (updateServiceWorker) await updateServiceWorker(true)
}
