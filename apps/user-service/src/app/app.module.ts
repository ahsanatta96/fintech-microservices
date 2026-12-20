import {
  DatabaseModule,
  HealthModule,
  JwtAuthModule,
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
    JwtAuthModule,
  ],
  controllers: [AuthController, UserController],
  providers: [AuthService, UserService],
})
export class AppModule {}
