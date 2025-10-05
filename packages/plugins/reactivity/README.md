# @norn/plugin-reactivity

Reactivity plugin for Norn using Proxy API. Perfect for vanilla JavaScript projects.

## Installation

\`\`\`bash
pnpm add @norn/core @norn/plugin-reactivity
\`\`\`

## Usage

\`\`\`typescript
import { createNorn, defineStore } from '@norn/core'
import { reactivityPlugin } from '@norn/plugin-reactivity'

const norn = createNorn({
  plugins: [reactivityPlugin()]
})

const useCounter = defineStore('counter', {
  state: () => ({ count: 0 }),
  actions: {
    increment() {
      this.count++
    }
  }
})

const counter = useCounter(norn)

// Subscribe to changes
counter.$subscribe((state) => {
  console.log('Count changed:', state.count)
})

counter.increment() // logs: "Count changed: 1"
\`\`\`
