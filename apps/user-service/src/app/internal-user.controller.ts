import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { UserService } from './user.service';
import { toPublicUser } from './utils/to-public-user';

/**
 * Service-to-service endpoints. Not protected by JWT and must not be exposed
 * through the API gateway.
 */
@Controller('internal/users')
export class InternalUserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    const user = await this.userService.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return toPublicUser(user);
  }
}
