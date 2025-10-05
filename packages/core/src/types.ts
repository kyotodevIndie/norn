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
 * Getter definition
 */
export type Getter = (state: any) => any

/**
 * Getters tree
 */
export type GettersTree = Record<string, Getter | ((...args: any[]) => any)>

/**
 * Action definition
 */
export type Action = (...args: any[]) => any

/**
 * Actions tree
 */
export type ActionsTree = Record<string, Action>

/**
 * Options API - Store definition object
 */
export interface StoreDefinition {
  id: string
  state?: () => StateTree
  getters?: GettersTree
  actions?: ActionsTree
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
export type StoreSetup = () => StoreSetupReturn

/**
 * Store instance type
 */
export interface Store {
  $id: string
  $state: StateTree
  $reset: () => void
  $patch: (partialState: Partial<StateTree>) => void
  $subscribe: (callback: SubscriptionCallback) => () => void
  $dispose: () => void
  [key: string]: any
}

/**
 * Subscription callback
 */
export type SubscriptionCallback = (
  state: StateTree,
  prevState: StateTree
) => void

/**
 * Store registry
 */
export interface StoreRegistry {
  [id: string]: Store
}

/**
 * Norn instance
 */
export interface NornInstance {
  _stores: StoreRegistry
  _plugins: NornPlugin[]
  install: (plugin: NornPlugin) => void
  getStore: (id: string) => Store | undefined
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
