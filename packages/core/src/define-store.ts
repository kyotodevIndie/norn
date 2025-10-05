import type {
  StoreDefinition,
  Store,
  StoreSetup,
  SubscriptionCallback,
  NornInstance
} from './types'
import { isState, isDerived } from './primitives'
import { createNorn } from './plugin-system'

/**
 * Define uma store - suporta Options API e Composition API
 */
export function defineStore(
  id: string,
  optionsOrSetup: StoreDefinition | StoreSetup
): (norn?: NornInstance) => Store {
  // Detecta se é Options API ou Composition API
  const isSetupStore = typeof optionsOrSetup === 'function'

  return function useStore(norn?: NornInstance): Store {
    // Se não passar norn, cria uma instância global (singleton)
    if (!norn) {
      if (!globalNorn) {
        globalNorn = createNorn()
      }
      norn = globalNorn
    }

    // Verifica se já existe
    const existingStore = norn.getStore(id)
    if (existingStore) {
      return existingStore
    }

    // Cria nova store
    const store = isSetupStore
      ? createSetupStore(id, optionsOrSetup as StoreSetup, norn)
      : createOptionsStore(id, optionsOrSetup as StoreDefinition, norn)

    // Registra no norn
    norn._stores[id] = store

    return store
  }
}

/**
 * Cria store usando Options API
 */
function createOptionsStore(
  id: string,
  options: StoreDefinition,
  norn: NornInstance
): Store {
  const { state: stateFn, getters = {}, actions = {} } = options

  // State inicial
  const initialState = stateFn ? stateFn() : {}
  const state = { ...initialState }

  // Subscribers
  const subscribers: Set<SubscriptionCallback> = new Set()

  // Função para notificar mudanças
  function notify(newState: any, oldState: any) {
    subscribers.forEach(callback => callback(newState, oldState))
  }

  // Proxy para interceptar mudanças no state
  const stateProxy = new Proxy(state, {
    set(target, key, value) {
      const prevState = { ...target }
      target[key as string] = value
      notify(target, prevState)
      return true
    }
  })

  // Cria getters computados
  const computedGetters: any = {}
  Object.keys(getters).forEach(key => {
    Object.defineProperty(computedGetters, key, {
      get() {
        const getter = getters[key]
        return typeof getter === 'function'
          ? getter.call(store, stateProxy)
          : getter
      },
      enumerable: true
    })
  })

  // Cria actions com contexto
  const boundActions: any = {}
  Object.keys(actions).forEach(key => {
    boundActions[key] = function (...args: any[]) {
      const result = actions[key].apply(store, args)
      return result
    }
  })

  // Monta store
  const store: Store = {
    $id: id,
    $state: stateProxy,

    $reset() {
      const newState = stateFn ? stateFn() : {}
      Object.keys(stateProxy).forEach(key => delete stateProxy[key])
      Object.assign(stateProxy, newState)
    },

    $patch(partialState: any) {
      Object.assign(stateProxy, partialState)
    },

    $subscribe(callback: SubscriptionCallback) {
      subscribers.add(callback)
      return () => subscribers.delete(callback)
    },

    $dispose() {
      subscribers.clear()
      delete norn._stores[id]
    },

    ...stateProxy,
    ...computedGetters,
    ...boundActions
  }

  return store
}

/**
 * Cria store usando Composition API
 */
function createSetupStore(
  id: string,
  setup: StoreSetup,
  norn: NornInstance
): Store {
  // Executa setup
  const setupReturn = setup()

  // Separa state, getters e actions
  const state: any = {}
  const getters: any = {}
  const actions: any = {}

  Object.keys(setupReturn).forEach(key => {
    const value = setupReturn[key]

    if (isState(value)) {
      // É um state()
      state[key] = value.value
    } else if (isDerived(value)) {
      // É um derive()
      Object.defineProperty(getters, key, {
        get: () => value.value,
        enumerable: true
      })
    } else if (typeof value === 'function') {
      // É uma action
      actions[key] = value
    } else {
      // Valor simples
      state[key] = value
    }
  })

  // Usa createOptionsStore internamente
  return createOptionsStore(
    id,
    {
      id,
      state: () => state,
      getters,
      actions
    },
    norn
  )
}

/**
 * Norn global singleton (opcional)
 */
let globalNorn: NornInstance | undefined
