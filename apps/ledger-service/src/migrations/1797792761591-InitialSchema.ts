import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1797792761591 implements MigrationInterface {
  name = 'InitialSchema1797792761591';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TYPE "public"."ledger_entry_direction" AS ENUM('debit', 'credit')`);
    await queryRunner.query(`CREATE TABLE "ledger_entries" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "transactionId" uuid NOT NULL, "walletId" uuid NOT NULL, "direction" "public"."ledger_entry_direction" NOT NULL, "amount" numeric(20,8) NOT NULL, "currency" character varying(10) NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_6efcb84411d3f08b08450ae75d5" PRIMARY KEY ("id"))`);
    await queryRunner.query(`CREATE TYPE "public"."transaction_type" AS ENUM('deposit', 'withdraw', 'transfer')`);
    await queryRunner.query(`CREATE TYPE "public"."transaction_status" AS ENUM('pending', 'completed', 'failed')`);
    await queryRunner.query(`CREATE TABLE "transactions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "walletId" uuid NOT NULL, "type" "public"."transaction_type" NOT NULL, "status" "public"."transaction_status" NOT NULL DEFAULT 'pending', "amount" numeric(20,8) NOT NULL, "currency" character varying(10) NOT NULL, "idempotencyKey" character varying(255), "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_86238dd0ae2d79be941104a5842" UNIQUE ("idempotencyKey"), CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id"))`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "transactions"`);
    await queryRunner.query(`DROP TYPE "public"."transaction_status"`);
    await queryRunner.query(`DROP TYPE "public"."transaction_type"`);
    await queryRunner.query(`DROP TABLE "ledger_entries"`);
    await queryRunner.query(`DROP TYPE "public"."ledger_entry_direction"`);
  }
}
