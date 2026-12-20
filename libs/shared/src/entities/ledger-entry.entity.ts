import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('ledger_entries')
export class LedgerEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  transactionId: string;

  @Column('uuid')
  walletId: string;

  @Column({ type: 'varchar', length: 10 })
  direction: string;

  @Column({ type: 'numeric', precision: 20, scale: 8, default: 0 })
  amount: number;

  @Column({ type: 'varchar', length: 10 })
  currency: string;

  @CreateDateColumn()
  createdAt: Date;
}
