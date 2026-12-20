import {
  InternalServiceConfig,
  internalGet,
} from '@fintech-microservices/shared/database';
import { Injectable } from '@nestjs/common';

export interface RemoteUser {
  id: string;
  email: string;
  name: string;
}

/** HTTP client for User Service internal endpoints. */
@Injectable()
export class UserServiceClient {
  private readonly config: InternalServiceConfig = {
    serviceName: 'User Service',
    baseUrl: process.env.USER_SERVICE_URL || 'http://localhost:3001/api',
  };

  /** Returns null if the user does not exist. Throws 503/502 if User Service fails. */
  getUser(userId: string): Promise<RemoteUser | null> {
    return internalGet<RemoteUser>(
      this.config,
      `/internal/users/${encodeURIComponent(userId)}`,
    );
  }
}
