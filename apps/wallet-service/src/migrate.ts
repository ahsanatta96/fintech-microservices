import {
  loadWorkspaceEnv,
  runMigrationCli,
} from '@fintech-microservices/shared/database';
import { getDatabaseOptions } from './app/database';

loadWorkspaceEnv();

runMigrationCli({
  serviceName: 'wallet-service',
  getDatabaseOptions,
  migrationsDir: 'apps/wallet-service/src/migrations',
});
