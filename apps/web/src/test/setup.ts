import '@testing-library/jest-dom'

// jsdom does not implement TextEncoder/TextDecoder, required by
// react-router-dom v7 and other Node-oriented dependencies.
import { TextDecoder, TextEncoder } from 'node:util'

if (typeof globalThis.TextEncoder === 'undefined') {
  Object.assign(globalThis, {
    TextEncoder,
    TextDecoder,
  })
}
