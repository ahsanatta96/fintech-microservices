import { bootstrapService, loadWorkspaceEnv } from '@fintech-microservices/shared/database';

async function main() {
  loadWorkspaceEnv();
  const { AppModule } = await import('./app/app.module');
  await bootstrapService(AppModule, 'wallet-service', 'WALLET_SERVICE_PORT', 3002);
}

main();
