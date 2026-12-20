import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
} from '@fintech-microservices/shared/database';
import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateWalletDto } from './dto';
import { WalletService } from './wallet.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Post('wallets')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateWalletDto) {
    // No admin role exists yet, so users may only create their own wallets.
    if (dto.userId !== user.id) {
      throw new ForbiddenException('You can only create wallets for yourself');
    }
    return this.walletService.create(dto.userId, dto.currency);
  }

  @Get('wallets/:id')
  async findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const wallet = await this.walletService.getById(id);
    // 404 rather than 403, so other users' wallet ids are not confirmed to exist.
    if (wallet.userId !== user.id) {
      throw new NotFoundException('Wallet not found');
    }
    return wallet;
  }

  @Get('users/:userId/wallets')
  findByUser(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    if (userId !== user.id) {
      throw new ForbiddenException('You can only list your own wallets');
    }
    return this.walletService.findByUserId(userId);
  }
}
