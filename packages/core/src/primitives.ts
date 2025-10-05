import type { StateRef, DerivedRef } from './types'

/**
 * Cria um valor de estado reativo (Composition API)
 * Similar ao ref() do Vue, mas com nome original
 */
export function state<T>(initialValue: T): StateRef<T> {
  return {
    value: initialValue,
    _isState: true
  }
}

/**
 * Cria um valor computado/derivado (Composition API)
 * Similar ao computed() do Vue
 */
export function derive<T>(getter: () => T): DerivedRef<T> {
  let cachedValue: T
  let isDirty = true

  return {
    get value(): T {
      if (isDirty) {
        cachedValue = getter()
        isDirty = false
      }
      return cachedValue
    },
    _isDerived: true
  }
}

/**
 * Verifica se um valor é StateRef
 */
export function isState(value: any): value is StateRef {
  return value && value._isState === true
}

/**
 * Verifica se um valor é DerivedRef
 */
export function isDerived(value: any): value is DerivedRef {
  return value && value._isDerived === true
}

/**
 * Unwrap value - pega o .value se for state/derived
 */
export function unwrap<T>(value: StateRef<T> | DerivedRef<T> | T): T {
  if (isState(value) || isDerived(value)) {
    return value.value
  }
  return value as T
}
