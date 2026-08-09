import { DataSource, DataSourceOptions } from 'typeorm';
import { User } from '../entities/user.entity';
import { Wallet } from '../entities/wallet.entity';
import { Transaction } from '../entities/transaction.entity';
import { LedgerEntry } from '../entities/ledger-entry.entity';

export const getDataSourceConfig = (
  database: string,
  host = process.env.POSTGRES_HOST || 'localhost',
  port = parseInt(process.env.POSTGRES_PORT || '5432'),
  username = process.env.POSTGRES_USER || 'postgres',
  password = process.env.POSTGRES_PASSWORD || 'postgres',
): DataSourceOptions => ({
  type: 'postgres',
  host,
  port,
  username,
  password,
  database,
  entities: [User, Wallet, Transaction, LedgerEntry],
  synchronize: false,
  migrations: ['dist/migrations/*.js'],
  migrationsTableName: 'typeorm_migrations',
});

export const getDataSource = (database: string): DataSource => {
  return new DataSource(getDataSourceConfig(database));
};
