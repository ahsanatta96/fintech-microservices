import { HealthModule } from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';

@Module({
  imports: [HealthModule.register('notification-service')],
})
export class AppModule {}
