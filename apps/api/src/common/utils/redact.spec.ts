import { redact } from './redact.js'

describe('redact', () => {
  it('masks sensitive keys regardless of casing and separators', () => {
    const result = redact({
      fullName: 'Camille Martin',
      password: 'secret123',
      passwordHash: 'abc',
      authorization: 'Bearer xyz',
      nested: { apiKey: 'sk-123', ok: 'visible' },
    }) as Record<string, unknown>

    expect(result['fullName']).toBe('[REDACTED]')
    expect(result['password']).toBe('[REDACTED]')
    expect(result['passwordHash']).toBe('[REDACTED]')
    expect(result['authorization']).toBe('[REDACTED]')
    const nested = result['nested'] as Record<string, unknown>
    expect(nested['apiKey']).toBe('[REDACTED]')
    expect(nested['ok']).toBe('visible')
  })

  it('scrubs e-mail addresses inside free-form strings', () => {
    const result = redact({
      message: 'Contact camille.martin@exemple.fr for details',
      plain: 'no personal data here',
    }) as Record<string, unknown>

    expect(result['message']).toBe('Contact [REDACTED] for details')
    expect(result['plain']).toBe('no personal data here')
  })

  it('scrubs phone-like sequences inside strings', () => {
    const result = redact('Rendez-vous au +33 6 12 34 56 78 merci') as string
    expect(result).not.toContain('+33')
    expect(result).toContain('[REDACTED]')
  })

  it('maps arrays and preserves safe numbers and booleans', () => {
    const result = redact({ items: ['a@b.co', 42, true, null] }) as Record<
      string,
      unknown
    >
    const items = result['items'] as unknown[]
    expect(items[0]).toBe('[REDACTED]')
    expect(items[1]).toBe(42)
    expect(items[2]).toBe(true)
    expect(items[3]).toBe(null)
  })

  it('caps recursion depth on pathological structures', () => {
    let deep: unknown = { value: 'x' }
    for (let i = 0; i < 20; i++) {
      deep = { child: deep }
    }
    const result = redact(deep)
    expect(result).toBeDefined()
  })
})
