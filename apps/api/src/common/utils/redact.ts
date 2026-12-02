/**
 * redact — recursively removes or masks sensitive values from objects before
 * they are logged. Never log: passwords, tokens, personal contact data,
 * or free-text CV content.
 */

const SENSITIVE_KEYS = [
  'password',
  'passwordhash',
  'newpassword',
  'currentpassword',
  'confirmpassword',
  'token',
  'accesstoken',
  'refreshtoken',
  'authorization',
  'secret',
  'apikey',
  'email',
  'phone',
  'address',
  'fullname',
  'photourl',
  'linkedin',
  'github',
  'website',
  'description',
  'summary',
  'snapshot',
]

const REDACTED = '[REDACTED]'

/** Matches common e-mail shapes in free-form strings. */
const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
/** Matches French/international phone-like sequences. */
const PHONE_PATTERN = /(?:\+?\d[\d\s().-]{7,}\d)/g

function redactString(value: string): string {
  return value.replace(EMAIL_PATTERN, REDACTED).replace(PHONE_PATTERN, REDACTED)
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  )
}

/**
 * Returns a copy of `input` where sensitive keys are masked and where
 * e-mails / phone-like sequences inside strings are scrubbed.
 * Arrays are mapped, plain objects recursed; other values pass through
 * (strings get pattern scrubbing).
 */
export function redact(input: unknown, depth = 0): unknown {
  // Depth guard against pathological or circular structures.
  if (depth > 8) return REDACTED

  if (typeof input === 'string') {
    return redactString(input)
  }

  if (Array.isArray(input)) {
    return input.map((item) => redact(item, depth + 1))
  }

  if (isPlainObject(input)) {
    const output: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(input)) {
      if (SENSITIVE_KEYS.includes(key.toLowerCase().replace(/[_\s]/g, ''))) {
        output[key] = REDACTED
      } else {
        output[key] = redact(value, depth + 1)
      }
    }
    return output
  }

  return input
}
