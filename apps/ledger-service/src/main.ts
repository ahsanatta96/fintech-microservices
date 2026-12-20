import { bootstrapService, loadWorkspaceEnv } from '@fintech-microservices/shared/database';

async function main() {
  loadWorkspaceEnv();
  const { AppModule } = await import('./app/app.module');
  await bootstrapService(AppModule, 'ledger-service', 'LEDGER_SERVICE_PORT', 3003);
}

main();
