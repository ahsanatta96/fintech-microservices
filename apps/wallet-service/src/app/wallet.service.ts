import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserServiceClient } from './clients/user-service.client';
import { Wallet } from './entities';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,
    private readonly userServiceClient: UserServiceClient,
  ) {}

  /** Creates a wallet after confirming the user exists in User Service. */
  async create(userId: string, currency: string): Promise<Wallet> {
    const user = await this.userServiceClient.getUser(userId);
    if (!user) {
      throw new UnprocessableEntityException(`User ${userId} does not exist`);
    }

    const wallet = this.walletRepository.create({ userId, currency });
    return this.walletRepository.save(wallet);
  }

  async findById(id: string): Promise<Wallet | null> {
    return this.walletRepository.findOne({ where: { id } });
  }

  async getById(id: string): Promise<Wallet> {
    const wallet = await this.findById(id);
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    return wallet;
  }

  async findByUserId(userId: string): Promise<Wallet[]> {
    return this.walletRepository.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
  }
}
