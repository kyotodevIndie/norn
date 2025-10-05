import type { NornInstance, NornPlugin, NornConfig, StoreRegistry } from './types'

/**
 * Cria uma instância do Norn
 */
export function createNorn(config: NornConfig = {}): NornInstance {
  const stores: StoreRegistry = {}
  const plugins: NornPlugin[] = []

  const norn: NornInstance = {
    _stores: stores,
    _plugins: plugins,

    install(plugin: NornPlugin) {
      if (plugins.find(p => p.name === plugin.name)) {
        console.warn(`[Norn] Plugin "${plugin.name}" already installed`)
        return
      }

      plugins.push(plugin)
      plugin.install(norn)
    },

    getStore(id: string) {
      return stores[id]
    }
  }

  // Instala plugins da config
  if (config.plugins) {
    config.plugins.forEach(plugin => norn.install(plugin))
  }

  return norn
}
