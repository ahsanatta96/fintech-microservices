import { Injectable } from '@nestjs/common';
import * as argon from 'argon2';
import { RegisterUserDto } from './dto';
import { UserService } from './user.service';
import { toPublicUser } from './utils/to-public-user';

@Injectable()
export class AuthService {
  constructor(private readonly userService: UserService) {}

  async register(registerUserDto: RegisterUserDto) {
    const hashedPassword = await argon.hash(registerUserDto.password);

    const user = await this.userService.create({
      email: registerUserDto.email,
      name: registerUserDto.name,
      password: hashedPassword,
    });

    return toPublicUser(user);
  }
}
