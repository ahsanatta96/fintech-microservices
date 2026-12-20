import { JwtSignOptions } from '@nestjs/jwt';

export const JWT_ALGORITHM = 'HS256';

/** Reads JWT_SECRET and fails fast at startup if it is missing or too short. */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'JWT_SECRET must be set and at least 32 characters long (see .env.example)',
    );
  }
  return secret;
}

export function getJwtExpiresIn(): JwtSignOptions['expiresIn'] {
  return (process.env.JWT_EXPIRES_IN || '1h') as JwtSignOptions['expiresIn'];
}
