import { bootstrapService, loadWorkspaceEnv } from '@fintech-microservices/shared/database';

async function main() {
  loadWorkspaceEnv();
  const { AppModule } = await import('./app/app.module');
  await bootstrapService(
    AppModule,
    'notification-service',
    'NOTIFICATION_SERVICE_PORT',
    3004,
  );
}

main();
