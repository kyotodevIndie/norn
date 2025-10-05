/**
 * Plugin system types
 */
export interface NornPlugin {
  name: string
  install: (norn: NornInstance) => void
}

/**
 * Norn instance configuration
 */
export interface NornConfig {
  plugins?: NornPlugin[]
}

/**
 * Store state type helper
 */
export type StateTree = Record<string, any>

/**
 * Getter definition - pode retornar qualquer tipo
 */
export type Getter<S extends StateTree = StateTree> = (state: S) => any

/**
 * Getters record with `this` context
 */
export type GettersTree<S extends StateTree = StateTree> = Record
  string,
  Getter<S> | ((this: S & UnwrapGetters<GettersTree<S>>) => any)
>

/**
 * Unwrap getters to get their return types
 */
export type UnwrapGetters<G extends GettersTree> = {
  [K in keyof G]: G[K] extends (...args: any[]) => infer R ? R : never
}

/**
 * Action definition
 */
export type Action = (...args: any[]) => any

/**
 * Actions tree with `this` context
 */
export type ActionsTree<S extends StateTree = StateTree, G extends GettersTree<S> = GettersTree<S>> = Record
  string,
  (this: S & UnwrapGetters<G> & ActionsTree<S, G>, ...args: any[]) => any
>

/**
 * Options API - Store definition object
 */
export interface StoreDefinition
  Id extends string = string,
  S extends StateTree = StateTree,
  G extends GettersTree<S> = GettersTree<S>,
  A extends ActionsTree<S, G> = ActionsTree<S, G>
> {
  id: Id
  state?: () => S
  getters?: G
  actions?: A
}

/**
 * Composition API - Setup function return
 */
export interface StoreSetupReturn extends StateTree {
  [key: string]: any
}

/**
 * Composition API - Setup function
 */
export type StoreSetup<SR extends StoreSetupReturn = StoreSetupReturn> = () => SR

/**
 * Store options - pode ser Options API ou Composition API
 */
export type DefineStoreOptions
  Id extends string,
  S extends StateTree,
  G extends GettersTree<S>,
  A extends ActionsTree<S, G>
> = StoreDefinition<Id, S, G, A>

/**
 * Store instance type
 */
export type Store
  Id extends string = string,
  S extends StateTree = StateTree,
  G extends GettersTree<S> = GettersTree<S>,
  A extends ActionsTree<S, G> = ActionsTree<S, G>
> = S & UnwrapGetters<G> & A & {
  $id: Id
  $state: S
  $reset: () => void
  $patch: (partialState: Partial<S>) => void
  $subscribe: (callback: SubscriptionCallback<S>) => () => void
  $dispose: () => void
}

/**
 * Subscription callback
 */
export type SubscriptionCallback<S extends StateTree = StateTree> = (
  state: S,
  prevState: S
) => void

/**
 * Store registry - mantém todas as stores criadas
 */
export interface StoreRegistry {
  [id: string]: Store<any, any, any, any>
}

/**
 * Norn instance
 */
export interface NornInstance {
  _stores: StoreRegistry
  _plugins: NornPlugin[]
  install: (plugin: NornPlugin) => void
  getStore: <T extends Store = Store>(id: string) => T | undefined
}

/**
 * Primitives for Composition API
 */
export interface StateRef<T = any> {
  value: T
  _isState: true
}

export interface DerivedRef<T = any> {
  readonly value: T
  _isDerived: true
}
