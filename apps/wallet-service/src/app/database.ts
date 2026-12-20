import { ServiceDatabaseOptions } from '@fintech-microservices/shared/database';
import { migrations } from '../migrations';
import { Wallet } from './entities';

// Single source of DB settings for both the running app and the migrate CLI.
// A function, so env vars are read after .env has been loaded.
export const getDatabaseOptions = (): ServiceDatabaseOptions => ({
  database: process.env.WALLET_SERVICE_DB || 'fintech_wallet_service',
  entities: [Wallet],
  migrations,
});
