import { DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EntitySchema } from 'typeorm';
import { getDataSourceConfig } from './database.config';

@Module({})
export class DatabaseModule {
  static forService(
    database: string,
    entities: (Function | EntitySchema)[],
  ): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRoot(getDataSourceConfig(database, entities)),
        TypeOrmModule.forFeature(entities),
      ],
      exports: [TypeOrmModule],
    };
  }
}
