import { DataSource, DataSourceOptions, EntitySchema } from 'typeorm';

export interface ServiceDatabaseOptions {
  database: string;
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  entities: (Function | EntitySchema)[];
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  migrations?: Function[];
}

export const getDataSourceConfig = ({
  database,
  entities,
  migrations = [],
}: ServiceDatabaseOptions): DataSourceOptions => ({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
  username: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'postgres',
  database,
  entities,
  synchronize: false,
  // Migrations are imported as classes (not globbed from disk) so they are
  // bundled by webpack together with the service.
  migrations,
  migrationsTableName: 'typeorm_migrations',
});

export const getDataSource = (options: ServiceDatabaseOptions): DataSource =>
  new DataSource(getDataSourceConfig(options));
