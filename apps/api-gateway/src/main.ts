import { bootstrapService, loadWorkspaceEnv } from '@fintech-microservices/shared/database';

async function main() {
  loadWorkspaceEnv();
  const { AppModule } = await import('./app/app.module');
  await bootstrapService(AppModule, 'api-gateway', 'API_GATEWAY_PORT', 3000);
}

main();
