import { IsNotEmpty, IsUUID, Matches } from 'class-validator';

export class CreateWalletDto {
  @IsNotEmpty()
  @IsUUID()
  userId: string;

  // ISO 4217 style code: three uppercase letters, e.g. USD, EUR, PKR.
  @IsNotEmpty()
  @Matches(/^[A-Z]{3}$/, {
    message: 'currency must be a 3-letter uppercase code, e.g. USD',
  })
  currency: string;
}
