import { HealthModule } from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';

@Module({
  imports: [HealthModule.register('api-gateway')],
})
export class AppModule {}
