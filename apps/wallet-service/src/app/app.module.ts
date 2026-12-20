import {
  DatabaseModule,
  HealthModule,
  JwtAuthModule,
} from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';
import { UserServiceClient } from './clients/user-service.client';
import { getDatabaseOptions } from './database';
import { InternalWalletController } from './internal-wallet.controller';
import { WalletController } from './wallet.controller';
import { WalletService } from './wallet.service';

@Module({
  imports: [
    HealthModule.register('wallet-service'),
    DatabaseModule.forService(getDatabaseOptions()),
    JwtAuthModule,
  ],
  controllers: [WalletController, InternalWalletController],
  providers: [WalletService, UserServiceClient],
})
export class AppModule {}
