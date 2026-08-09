import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Transaction } from './transaction.entity';
import { Wallet } from './wallet.entity';

@Entity('ledger_entries')
export class LedgerEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  transactionId: string;

  @ManyToOne(() => Transaction, { eager: false })
  @JoinColumn({ name: 'transactionId' })
  transaction: Transaction;

  @Column('uuid')
  walletId: string;

  @ManyToOne(() => Wallet, { eager: false })
  @JoinColumn({ name: 'walletId' })
  wallet: Wallet;

  @Column({ type: 'varchar', length: 10 })
  direction: string;

  @Column({ type: 'numeric', precision: 20, scale: 8, default: 0 })
  amount: number;

  @Column({ type: 'varchar', length: 10 })
  currency: string;

  @CreateDateColumn()
  createdAt: Date;
}
