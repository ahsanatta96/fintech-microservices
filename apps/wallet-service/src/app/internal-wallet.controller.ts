import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { WalletService } from './wallet.service';

/**
 * Service-to-service endpoints (used by Ledger Service). Not protected by JWT
 * and must not be exposed through the API gateway.
 */
@Controller('internal/wallets')
export class InternalWalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get(':id')
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.walletService.getById(id);
  }
}
