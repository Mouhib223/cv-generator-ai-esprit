import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import {
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator'
import { PASSWORD_POLICY } from '../../auth/dto/auth.dto.js'

function NormalizeEmail() {
  return Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Camille Martin' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName?: string

  @ApiPropertyOptional({ example: 'camille@exemple.fr' })
  @IsOptional()
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email?: string
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'AncienMotdepasse1' })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  currentPassword!: string

  @ApiProperty({
    example: 'NouveauMotdepasse1',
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
  newPassword!: string
}

export class PublicUserResponse {
  @ApiProperty({ example: 'cmx8f2x9q' })
  id!: string

  @ApiProperty({ example: 'Camille Martin' })
  fullName!: string

  @ApiProperty({ example: 'camille@exemple.fr' })
  email!: string

  @ApiProperty({ example: '2026-12-02T14:00:00.000Z' })
  createdAt!: string
}
