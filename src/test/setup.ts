import { afterEach } from 'vitest'
import { cleanup } from './react.tsx'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

afterEach(async () => {
  await cleanup()
})
