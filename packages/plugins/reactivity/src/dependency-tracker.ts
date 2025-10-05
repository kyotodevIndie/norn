/**
 * Sistema de rastreamento de dependências
 * Inspirado no sistema de reatividade do Vue
 */

type Dep = Set<ReactiveEffect>
type KeyToDepMap = Map<any, Dep>
const targetMap = new WeakMap<any, KeyToDepMap>()

export interface ReactiveEffect {
  (): void
  deps: Dep[]
}

let activeEffect: ReactiveEffect | undefined

/**
 * Registra uma dependência durante o acesso de uma propriedade
 */
export function track(target: object, key: string | symbol) {
  if (!activeEffect) return

  let depsMap = targetMap.get(target)
  if (!depsMap) {
    targetMap.set(target, (depsMap = new Map()))
  }

  let dep = depsMap.get(key)
  if (!dep) {
    depsMap.set(key, (dep = new Set()))
  }

  dep.add(activeEffect)
  activeEffect.deps.push(dep)
}

/**
 * Dispara os efeitos quando uma propriedade é modificada
 */
export function trigger(target: object, key: string | symbol) {
  const depsMap = targetMap.get(target)
  if (!depsMap) return

  const dep = depsMap.get(key)
  if (dep) {
    // Cria uma cópia para evitar loop infinito
    const effects = [...dep]
    effects.forEach(effect => effect())
  }
}

/**
 * Executa uma função e rastreia suas dependências
 */
export function effect(fn: () => void): ReactiveEffect {
  const effectFn: ReactiveEffect = () => {
    cleanup(effectFn)
    activeEffect = effectFn
    try {
      fn()
    } finally {
      activeEffect = undefined
    }
  }

  effectFn.deps = []
  effectFn()
  return effectFn
}

/**
 * Limpa as dependências de um efeito
 */
function cleanup(effect: ReactiveEffect) {
  const { deps } = effect
  if (deps.length) {
    for (let i = 0; i < deps.length; i++) {
      deps[i].delete(effect)
    }
    deps.length = 0
  }
}
