import {
  DatabaseModule,
  HealthModule,
  Wallet,
} from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';

@Module({
  imports: [
    HealthModule.register('wallet-service'),
    DatabaseModule.forService(
      process.env.WALLET_SERVICE_DB || 'fintech_wallet_service',
      [Wallet],
    ),
  ],
})
export class AppModule {}
