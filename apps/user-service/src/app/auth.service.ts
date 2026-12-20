import { JwtPayload } from '@fintech-microservices/shared/database';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon from 'argon2';
import { LoginDto, RegisterUserDto } from './dto';
import { User } from './entities';
import { UserService } from './user.service';
import { PublicUser, toPublicUser } from './utils/to-public-user';

export interface AuthResult {
  user: PublicUser;
  accessToken: string;
}

@Injectable()
export class AuthService {
  // Hash used when the email is unknown, so a login for a missing user costs
  // the same time as one with a wrong password (no email enumeration by timing).
  private dummyHash?: Promise<string>;

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerUserDto: RegisterUserDto): Promise<AuthResult> {
    const hashedPassword = await argon.hash(registerUserDto.password);

    const user = await this.userService.create({
      email: registerUserDto.email,
      name: registerUserDto.name,
      password: hashedPassword,
    });

    return this.buildAuthResult(user);
  }

  async login(loginDto: LoginDto): Promise<AuthResult> {
    const user = await this.userService.findByEmail(loginDto.email);

    if (!user) {
      this.dummyHash ??= argon.hash('dummy-password-for-timing');
      await argon.verify(await this.dummyHash, loginDto.password);
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await argon.verify(user.password, loginDto.password);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.buildAuthResult(user);
  }

  async me(userId: string): Promise<{ user: PublicUser }> {
    const user = await this.userService.findById(userId);

    // Valid token, but the user no longer exists.
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return { user: toPublicUser(user) };
  }

  private async buildAuthResult(user: User): Promise<AuthResult> {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    const accessToken = await this.jwtService.signAsync(payload);
    return { user: toPublicUser(user), accessToken };
  }
}
