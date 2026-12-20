import {
  DatabaseModule,
  HealthModule,
} from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';
import { LedgerEntry, Transaction } from './entities';

@Module({
  imports: [
    HealthModule.register('ledger-service'),
    DatabaseModule.forService(
      process.env.LEDGER_SERVICE_DB || 'fintech_ledger_service',
      [Transaction, LedgerEntry],
    ),
  ],
})
export class AppModule {}
