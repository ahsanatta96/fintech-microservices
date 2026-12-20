import { DataSource, DataSourceOptions, EntitySchema } from 'typeorm';

export const getDataSourceConfig = (
  database: string,
  entities: (Function | EntitySchema)[],
  host = process.env.POSTGRES_HOST || 'localhost',
  port = parseInt(process.env.POSTGRES_PORT || '5432', 10),
  username = process.env.POSTGRES_USER || 'postgres',
  password = process.env.POSTGRES_PASSWORD || 'postgres',
): DataSourceOptions => ({
  type: 'postgres',
  host,
  port,
  username,
  password,
  database,
  entities,
  synchronize: false,
  migrations: ['dist/migrations/*.js'],
  migrationsTableName: 'typeorm_migrations',
});

export const getDataSource = (
  database: string,
  entities: (Function | EntitySchema)[],
): DataSource => {
  return new DataSource(getDataSourceConfig(database, entities));
};
