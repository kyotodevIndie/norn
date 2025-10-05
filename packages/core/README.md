# @norn/core

The core package of Norn state management library.

## Installation

\`\`\`bash
npm install @norn/core
\`\`\`

## Usage

\`\`\`typescript
import { defineStore } from '@norn/core'

export const useCounterStore = defineStore('counter', {
  state: () => ({
    count: 0
  }),
  getters: {
    double: (state) => state.count * 2
  },
  actions: {
    increment() {
      this.count++
    }
  }
})
\`\`\`
