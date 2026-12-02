import { SetMetadata } from '@nestjs/common'

export const IS_PUBLIC_KEY = 'isPublic'

/**
 * Marks a route as accessible without a valid access token.
 * Use sparingly: register, login, refresh and health are the only
 * public routes.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true)
