import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDataSourceConfig } from './database.config';
import { User } from '../entities/user.entity';
import { Wallet } from '../entities/wallet.entity';
import { Transaction } from '../entities/transaction.entity';
import { LedgerEntry } from '../entities/ledger-entry.entity';

@Module({})
export class DatabaseModule {
  static forService(database: string): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRoot(getDataSourceConfig(database)),
        TypeOrmModule.forFeature([User, Wallet, Transaction, LedgerEntry]),
      ],
      exports: [TypeOrmModule],
    };
  }
}
