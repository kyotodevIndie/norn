import type { NornPlugin, NornInstance, Store } from '@norn/core'
import { reactive } from './reactive'
import { effect } from './dependency-tracker'

export interface ReactivityPluginOptions {
  /**
   * Enable debug logging
   */
  debug?: boolean
}

/**
 * Plugin de reatividade para Norn
 * Adiciona reatividade automática usando Proxy API
 */
export function reactivityPlugin(options: ReactivityPluginOptions = {}): NornPlugin {
  return {
    name: 'norn:reactivity',
    
    install(norn: NornInstance) {
      if (options.debug) {
        console.log('[Norn Reactivity] Plugin installed')
      }

      // Intercepta a criação de stores
      const originalGetStore = norn.getStore.bind(norn)
      
      norn.getStore = function <T extends Store = Store>(id: string): T | undefined {
        const store = originalGetStore(id)
        
        if (store && !isStoreReactive(store)) {
          makeStoreReactive(store, options)
        }
        
        return store as T
      }
    }
  }
}

/**
 * Marca stores que já são reativas
 */
const reactiveStores = new WeakSet<Store>()

function isStoreReactive(store: Store): boolean {
  return reactiveStores.has(store)
}

/**
 * Torna uma store reativa
 */
function makeStoreReactive(store: Store, options: ReactivityPluginOptions) {
  // Torna o state reativo
  const reactiveState = reactive(store.$state)
  
  // Substitui propriedades do state no store
  Object.keys(store.$state).forEach(key => {
    Object.defineProperty(store, key, {
      get() {
        return reactiveState[key]
      },
      set(value) {
        reactiveState[key] = value
      },
      enumerable: true,
      configurable: true
    })
  })

  // Envolve $subscribe para usar effect
  const originalSubscribe = store.$subscribe.bind(store)
  store.$subscribe = (callback: (state: any, prevState: any) => void) => {
    effect(() => {
      callback(store.$state, store.$state)
    })
    
    // Mantém o original também
    return originalSubscribe(callback)
  }

  // Marca como reativa
  reactiveStores.add(store)

  if (options.debug) {
    console.log(`[Norn Reactivity] Store "${store.$id}" is now reactive`)
  }
}
