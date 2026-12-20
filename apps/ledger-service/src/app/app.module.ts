import {
  DatabaseModule,
  HealthModule,
} from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';
import { getDatabaseOptions } from './database';

@Module({
  imports: [
    HealthModule.register('ledger-service'),
    DatabaseModule.forService(getDatabaseOptions()),
  ],
})
export class AppModule {}
