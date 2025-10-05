import type {
  DefineStoreOptions,
  Store,
  StateTree,
  GettersTree,
  ActionsTree,
  StoreSetup,
  StoreSetupReturn,
  SubscriptionCallback,
  NornInstance
} from './types'
import { isState, isDerived, unwrap } from './primitives'

/**
 * Define uma store - suporta Options API e Composition API
 */
export function defineStore
  Id extends string,
  S extends StateTree = StateTree,
  G extends GettersTree<S> = GettersTree<S>,
  A extends ActionsTree<S, G> = ActionsTree<S, G>
>(
  id: Id,
  options: DefineStoreOptions<Id, S, G, A>
): (norn?: NornInstance) => Store<Id, S, G, A>

export function defineStore
  Id extends string,
  SR extends StoreSetupReturn = StoreSetupReturn
>(
  id: Id,
  setup: StoreSetup<SR>
): (norn?: NornInstance) => Store<Id, any, any, any>

export function defineStore(
  id: string,
  optionsOrSetup: any
): (norn?: NornInstance) => Store<any, any, any, any> {
  // Detecta se é Options API ou Composition API
  const isSetupStore = typeof optionsOrSetup === 'function'

  return function useStore(norn?: NornInstance): Store<any, any, any, any> {
    // Se não passar norn, cria uma instância global (singleton)
    if (!norn) {
      if (!globalNorn) {
        globalNorn = createGlobalNorn()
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
      ? createSetupStore(id, optionsOrSetup, norn)
      : createOptionsStore(id, optionsOrSetup, norn)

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
  options: DefineStoreOptions<string, any, any, any>,
  norn: NornInstance
): Store<any, any, any, any> {
  const { state: stateFn, getters = {}, actions = {} } = options

  // State inicial
  const initialState = stateFn ? stateFn() : {}
  const state = { ...initialState }

  // Subscribers
  const subscribers: Set<SubscriptionCallback<any>> = new Set()

  // Função para notificar mudanças
  function notify(newState: any, oldState: any) {
    subscribers.forEach(callback => callback(newState, oldState))
  }

  // Cria getters computados
  const computedGetters: any = {}
  Object.keys(getters).forEach(key => {
    Object.defineProperty(computedGetters, key, {
      get() {
        const getter = getters[key]
        return typeof getter === 'function'
          ? getter.call(store, state)
          : getter
      },
      enumerable: true
    })
  })

  // Cria actions com contexto
  const boundActions: any = {}
  Object.keys(actions).forEach(key => {
    boundActions[key] = function (...args: any[]) {
      const prevState = { ...state }
      const result = actions[key].apply(store, args)
      notify(state, prevState)
      return result
    }
  })

  // Monta store
  const store: Store<any, any, any, any> = {
    $id: id,
    $state: state,

    $reset() {
      Object.assign(state, stateFn ? stateFn() : {})
      notify(state, state)
    },

    $patch(partialState: any) {
      const prevState = { ...state }
      Object.assign(state, partialState)
      notify(state, prevState)
    },

    $subscribe(callback: SubscriptionCallback<any>) {
      subscribers.add(callback)
      return () => subscribers.delete(callback)
    },

    $dispose() {
      subscribers.clear()
      delete norn._stores[id]
    },

    ...state,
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
  setup: StoreSetup<any>,
  norn: NornInstance
): Store<any, any, any, any> {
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

function createGlobalNorn(): NornInstance {
  // Importa dinamicamente para evitar circular dependency
  const { createNorn } = require('./plugin-system')
  return createNorn()
}
