import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { EntryDirection } from './ledger.enums';

@Entity('ledger_entries')
export class LedgerEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  transactionId: string;

  @Column('uuid')
  walletId: string;

  @Column({
    type: 'enum',
    enum: EntryDirection,
    enumName: 'ledger_entry_direction',
  })
  direction: EntryDirection;

  // NUMERIC(20,8). The pg driver returns numeric values as strings, so the
  // field is typed as string to keep full precision. Never convert to number.
  @Column({ type: 'numeric', precision: 20, scale: 8 })
  amount: string;

  @Column({ type: 'varchar', length: 10 })
  currency: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
