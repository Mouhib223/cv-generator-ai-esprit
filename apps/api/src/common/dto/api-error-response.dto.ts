import { ApiProperty } from '@nestjs/swagger'

/**
 * Canonical error payload returned by the global exception filter.
 * DTO classes exist for every response/request shape so Swagger
 * documents the real contract.
 */
export class ApiErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode!: number

  @ApiProperty({ example: 'NOT_FOUND' })
  code!: string

  @ApiProperty({ example: 'La ressource demandée est introuvable.' })
  message!: string

  @ApiProperty({
    example: null,
    required: false,
    description: 'Structured details (e.g. validation field errors).',
  })
  details?: unknown

  @ApiProperty({ example: '2026-12-02T14:03:12.000Z' })
  timestamp!: string

  @ApiProperty({ example: '/api/v1/cvs/ckx1' })
  path!: string
}
