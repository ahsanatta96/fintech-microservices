import {
  loadWorkspaceEnv,
  runMigrationCli,
} from '@fintech-microservices/shared/database';
import { getDatabaseOptions } from './app/database';

loadWorkspaceEnv();

runMigrationCli({
  serviceName: 'ledger-service',
  getDatabaseOptions,
  migrationsDir: 'apps/ledger-service/src/migrations',
});
