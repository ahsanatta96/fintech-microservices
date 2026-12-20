import {
  loadWorkspaceEnv,
  runMigrationCli,
} from '@fintech-microservices/shared/database';
import { getDatabaseOptions } from './app/database';

loadWorkspaceEnv();

runMigrationCli({
  serviceName: 'user-service',
  getDatabaseOptions,
  migrationsDir: 'apps/user-service/src/migrations',
});
