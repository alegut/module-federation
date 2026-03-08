import { type Component } from 'vue'
import RemoteUnavailable from '@/components/RemoteUnavailable.vue'

type RemoteLoader = () => Promise<{ default: Component }>

const RETRY_COUNT = 3
const RETRY_DELAY_MS = 1000

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

const loadWithRetry = async (loader: RemoteLoader): Promise<{ default: Component }> => {
  let lastError: unknown

  for (let attempt = 1; attempt <= RETRY_COUNT; attempt++) {
    try {
      return await loader()
    } catch (error) {
      lastError = error
      if (attempt < RETRY_COUNT) {
        await delay(RETRY_DELAY_MS * attempt)
      }
    }
  }

  throw lastError
}

export const loadRemoteComponent =
  (loader: RemoteLoader) => (): Promise<{ default: Component }> =>
    loadWithRetry(loader).catch(() => ({ default: RemoteUnavailable }))
