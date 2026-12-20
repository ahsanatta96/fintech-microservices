import { bootstrapService, loadWorkspaceEnv } from '@fintech-microservices/shared/database';

async function main() {
  loadWorkspaceEnv();
  const { AppModule } = await import('./app/app.module');
  await bootstrapService(AppModule, 'user-service', 'USER_SERVICE_PORT', 3001);
}

main();
