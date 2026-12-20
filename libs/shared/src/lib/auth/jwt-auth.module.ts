import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JwtAuthGuard } from './jwt-auth.guard';
import { getJwtExpiresIn, getJwtSecret, JWT_ALGORITHM } from './jwt-config';

/**
 * Shared JWT setup. Every service that protects routes imports this module.
 * It exports JwtService (to sign tokens, used by user-service) and JwtAuthGuard.
 */
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: getJwtSecret(),
        signOptions: { algorithm: JWT_ALGORITHM, expiresIn: getJwtExpiresIn() },
        verifyOptions: { algorithms: [JWT_ALGORITHM] },
      }),
    }),
  ],
  providers: [JwtAuthGuard],
  exports: [JwtModule, JwtAuthGuard],
})
export class JwtAuthModule {}
