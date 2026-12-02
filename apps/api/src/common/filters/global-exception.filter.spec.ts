import { jest } from '@jest/globals'
import {
  BadRequestException,
  HttpException,
  NotFoundException,
} from '@nestjs/common'
import type { ArgumentsHost } from '@nestjs/common'
import { GlobalExceptionFilter } from './global-exception.filter.js'

function createMockHost(url = '/api/v1/test') {
  const json = jest.fn<(body: Record<string, unknown>) => void>()
  const status = jest
    .fn<(code: number) => { json: typeof json }>()
    .mockReturnValue({ json })

  const host: ArgumentsHost = {
    switchToHttp: () => ({
      getResponse: () => ({ status }),
      getRequest: () => ({ url }),
    }),
  } as unknown as ArgumentsHost

  return { host, status, json }
}

describe('GlobalExceptionFilter', () => {
  let filter: GlobalExceptionFilter

  beforeEach(() => {
    filter = new GlobalExceptionFilter()
  })

  it('formats HttpExceptions with the canonical shape', () => {
    const { host, status, json } = createMockHost()
    filter.catch(new NotFoundException('Introuvable'), host)

    expect(status).toHaveBeenCalledWith(404)
    const body = json.mock.calls[0][0]
    expect(body).toMatchObject({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Introuvable',
      path: '/api/v1/test',
    })
    expect(typeof body.timestamp).toBe('string')
  })

  it('maps validation errors to 400 with field details', () => {
    const { host, status, json } = createMockHost()
    filter.catch(
      new BadRequestException([
        'email must be an email',
        'password must be longer',
      ]),
      host,
    )

    expect(status).toHaveBeenCalledWith(400)
    const body = json.mock.calls[0][0]
    expect(body.code).toBe('VALIDATION_ERROR')
    expect(body.details).toEqual([
      'email must be an email',
      'password must be longer',
    ])
  })

  it('maps Prisma unique-constraint errors to 409 CONFLICT', () => {
    const { host, status, json } = createMockHost()
    const prismaError = Object.assign(new Error('Unique constraint failed'), {
      code: 'P2002',
      meta: { target: ['email'] },
      clientVersion: '6.19.3',
    })
    filter.catch(prismaError, host)

    expect(status).toHaveBeenCalledWith(409)
    const body = json.mock.calls[0][0]
    expect(body.code).toBe('CONFLICT')
    expect(body.message).toContain('email')
  })

  it('maps Prisma not-found errors to 404', () => {
    const { host, status, json } = createMockHost()
    const prismaError = Object.assign(new Error('Record not found'), {
      code: 'P2025',
      meta: {},
      clientVersion: '6.19.3',
    })
    filter.catch(prismaError, host)

    expect(status).toHaveBeenCalledWith(404)
    const body = json.mock.calls[0][0]
    expect(body.code).toBe('NOT_FOUND')
  })

  it('returns a generic 500 for unknown errors, without leaking internals', () => {
    const { host, status, json } = createMockHost()
    filter.catch(new Error('secret stack trace with token=abc'), host)

    expect(status).toHaveBeenCalledWith(500)
    const body = json.mock.calls[0][0]
    expect(body).toMatchObject({
      statusCode: 500,
      code: 'INTERNAL_ERROR',
    })
    expect(body.message).not.toContain('token')
    expect(JSON.stringify(body)).not.toContain('secret stack')
  })

  it('maps HTTP 5xx exceptions to a specific 5xx code', () => {
    const { host, status, json } = createMockHost()
    filter.catch(new HttpException('boom', 503), host)

    expect(status).toHaveBeenCalledWith(503)
    const body = json.mock.calls[0][0]
    expect(body.code).toBe('SERVICE_UNAVAILABLE')
  })
})
