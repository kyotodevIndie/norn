import { effect, track } from './dependency-tracker'

export interface ComputedRef<T = any> {
  readonly value: T
  _isComputed: true
}

/**
 * Cria um valor computado que recalcula automaticamente
 */
export function computed<T>(getter: () => T): ComputedRef<T> {
  let value: T
  let dirty = true

  const effectFn = effect(() => {
    if (dirty) {
      value = getter()
      dirty = false
    }
  })

  return {
    get value() {
      if (dirty) {
        effectFn()
      }
      // Rastreia o acesso ao computed
      track(obj, 'value')
      return value
    },
    _isComputed: true
  } as ComputedRef<T>
}

// Objeto auxiliar para tracking
const obj = {}
