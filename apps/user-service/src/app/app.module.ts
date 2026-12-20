import {
  DatabaseModule,
  HealthModule,
} from '@fintech-microservices/shared/database';
import { Module } from '@nestjs/common';
import { getDatabaseOptions } from './database';
import {
  AuthController,
  AuthService,
  UserController,
  UserService,
} from './index';

@Module({
  imports: [
    HealthModule.register('user-service'),
    DatabaseModule.forService(getDatabaseOptions()),
  ],
  controllers: [AuthController, UserController],
  providers: [AuthService, UserService],
})
export class AppModule {}
