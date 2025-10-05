import { track, trigger } from './dependency-tracker'

const reactiveMap = new WeakMap<object, any>()

/**
 * Torna um objeto reativo usando Proxy
 */
export function reactive<T extends object>(target: T): T {
  // Se já é reativo, retorna
  if (reactiveMap.has(target)) {
    return reactiveMap.get(target)
  }

  // Cria proxy reativo
  const proxy = new Proxy(target, {
    get(target, key, receiver) {
      const result = Reflect.get(target, key, receiver)
      
      // Rastreia acesso
      track(target, key)
      
      // Se for objeto, torna reativo recursivamente
      if (result && typeof result === 'object') {
        return reactive(result)
      }
      
      return result
    },

    set(target, key, value, receiver) {
      const oldValue = (target as any)[key]
      const result = Reflect.set(target, key, value, receiver)
      
      // Só dispara se o valor mudou
      if (oldValue !== value) {
        trigger(target, key)
      }
      
      return result
    },

    deleteProperty(target, key) {
      const hadKey = Object.prototype.hasOwnProperty.call(target, key)
      const result = Reflect.deleteProperty(target, key)
      
      if (hadKey && result) {
        trigger(target, key)
      }
      
      return result
    }
  })

  reactiveMap.set(target, proxy)
  return proxy
}

/**
 * Verifica se um valor é reativo
 */
export function isReactive(value: any): boolean {
  return !!(value && reactiveMap.has(value))
}
