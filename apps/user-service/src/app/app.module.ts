import {
  DatabaseModule,
  HealthModule,
} from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';
import { User } from './entities';
import {
  AuthController,
  AuthService,
  UserController,
  UserService,
} from './index';

@Module({
  imports: [
    HealthModule.register('user-service'),
    DatabaseModule.forService(
      process.env.USER_SERVICE_DB || 'fintech_user_service',
      [User],
    ),
  ],
  controllers: [AuthController, UserController],
  providers: [AuthService, UserService],
})
export class AppModule {}
