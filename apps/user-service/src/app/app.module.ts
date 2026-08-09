import { DatabaseModule } from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';

@Module({
  imports: [
    DatabaseModule.forService(
      process.env.USER_SERVICE_DB || 'fintech_user_service',
    ),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
