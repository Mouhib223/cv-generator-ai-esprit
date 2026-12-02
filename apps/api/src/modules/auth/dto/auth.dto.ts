import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator'

/** Trims and lower-cases e-mails before validation and storage. */
function NormalizeEmail() {
  return Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
}

/**
 * Password policy: at least 8 characters, one lowercase letter, one
 * uppercase letter and one digit.
 */
export const PASSWORD_POLICY = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/

export class RegisterDto {
  @ApiProperty({ example: 'Camille Martin' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName!: string

  @ApiProperty({ example: 'camille@exemple.fr' })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email!: string

  @ApiProperty({
    example: 'Motdepasse1',
    description:
      'Au moins 8 caractères, une minuscule, une majuscule et un chiffre.',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(PASSWORD_POLICY, {
    message:
      'Le mot de passe doit contenir au moins 8 caractères, une minuscule, une majuscule et un chiffre.',
  })
  password!: string
}

export class LoginDto {
  @ApiProperty({ example: 'camille@exemple.fr' })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email!: string

  @ApiProperty({ example: 'Motdepasse1' })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string
}

export class AuthUserDto {
  @ApiProperty({ example: 'cmx8f2x9q' })
  id!: string

  @ApiProperty({ example: 'Camille Martin' })
  fullName!: string

  @ApiProperty({ example: 'camille@exemple.fr' })
  email!: string

  @ApiProperty({ example: '2026-12-02T14:00:00.000Z' })
  createdAt!: string
}

export class AuthResponse {
  @ApiProperty({ type: AuthUserDto })
  user!: AuthUserDto

  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIs...',
    description: 'Short-lived JWT access token (Authorization: Bearer).',
  })
  accessToken!: string
}
