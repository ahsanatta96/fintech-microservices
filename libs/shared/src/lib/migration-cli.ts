import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { Query } from 'typeorm/driver/Query';
import { getDataSource, ServiceDatabaseOptions } from './database.config';

const USAGE = `Usage: migrate.js <command>

Commands:
  run              Apply all pending migrations (default)
  revert           Undo the most recently applied migration
  show             List migrations and whether each is applied
  generate <Name>  Diff entities against the database and write a new migration
  check            Exit with code 1 if entities and database schema differ`;

export interface MigrationCliOptions {
  serviceName: string;
  // Returns DB options. Called after .env is loaded, so env vars are available.
  getDatabaseOptions: () => ServiceDatabaseOptions;
  // Source folder for new migration files, relative to the workspace root.
  migrationsDir: string;
}

/**
 * Small migration CLI bundled into each service as dist/apps/<service>/migrate.js.
 * It replaces the TypeORM CLI, which needs ts-node to load TypeScript sources.
 */
export async function runMigrationCli(
  options: MigrationCliOptions,
  argv: string[] = process.argv.slice(2),
): Promise<void> {
  const [command = 'run', name] = argv;
  const dataSource = getDataSource(options.getDatabaseOptions());

  try {
    switch (command) {
      case 'run': {
        await dataSource.initialize();
        const applied = await dataSource.runMigrations({ transaction: 'each' });
        console.log(
          `[${options.serviceName}] applied ${applied.length} migration(s)` +
            applied.map((m) => `\n  - ${m.name}`).join(''),
        );
        break;
      }
      case 'revert': {
        await dataSource.initialize();
        await dataSource.undoLastMigration({ transaction: 'each' });
        console.log(`[${options.serviceName}] reverted last migration`);
        break;
      }
      case 'show': {
        await dataSource.initialize();
        // TypeORM logs each migration as [X] applied or [ ] pending.
        dataSource.setOptions({ logging: ['schema'] });
        const pending = await dataSource.showMigrations();
        console.log(
          `[${options.serviceName}] ${pending ? 'has pending migrations' : 'up to date'}`,
        );
        break;
      }
      case 'generate': {
        if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) {
          throw new Error('generate needs a PascalCase name, e.g. generate AddWalletStatus');
        }
        await dataSource.initialize();
        const { upQueries, downQueries } = await dataSource.driver
          .createSchemaBuilder()
          .log();
        if (upQueries.length === 0) {
          console.log(`[${options.serviceName}] no schema changes, nothing generated`);
          break;
        }
        const file = writeMigration(options.migrationsDir, name, upQueries, downQueries);
        writeMigrationIndex(options.migrationsDir);
        console.log(`[${options.serviceName}] wrote ${file}. Review it, then rebuild and run.`);
        break;
      }
      case 'check': {
        await dataSource.initialize();
        const { upQueries } = await dataSource.driver.createSchemaBuilder().log();
        if (upQueries.length > 0) {
          console.error(
            `[${options.serviceName}] schema drift, run generate:\n` +
              upQueries.map((q) => `  ${q.query}`).join('\n'),
          );
          process.exitCode = 1;
        } else {
          console.log(`[${options.serviceName}] entities match the database schema`);
        }
        break;
      }
      default:
        console.error(USAGE);
        process.exitCode = 1;
    }
  } catch (error) {
    console.error(`[${options.serviceName}] migration command failed:`, error);
    process.exitCode = 1;
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

function toStatement(query: Query): string {
  const sql = query.query
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${');
  const params = query.parameters?.length
    ? `, ${JSON.stringify(query.parameters)}`
    : '';
  return `    await queryRunner.query(\`${sql}\`${params});`;
}

function writeMigration(
  dir: string,
  name: string,
  upQueries: Query[],
  downQueries: Query[],
): string {
  const timestamp = Date.now();
  const className = `${name}${timestamp}`;
  const content = `import { MigrationInterface, QueryRunner } from 'typeorm';

export class ${className} implements MigrationInterface {
  name = '${className}';

  public async up(queryRunner: QueryRunner): Promise<void> {
${upQueries.map(toStatement).join('\n')}
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
${[...downQueries].reverse().map(toStatement).join('\n')}
  }
}
`;
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${timestamp}-${name}.ts`);
  writeFileSync(file, content);
  return file;
}

/** Rewrites <dir>/index.ts so it imports every migration file in timestamp order. */
function writeMigrationIndex(dir: string): void {
  const entries = readdirSync(dir)
    .filter((f) => /^\d+-[A-Za-z0-9]+\.ts$/.test(f))
    .sort()
    .map((f) => {
      const match = readFileSync(join(dir, f), 'utf8').match(/export class (\w+)/);
      if (!match) throw new Error(`No exported class in migration ${f}`);
      return { className: match[1], module: `./${f.replace(/\.ts$/, '')}` };
    });

  const content = `// Generated by "migrate generate". Do not edit by hand.
${entries.map((e) => `import { ${e.className} } from '${e.module}';`).join('\n')}

export const migrations = [
${entries.map((e) => `  ${e.className},`).join('\n')}
];
`;
  writeFileSync(join(dir, 'index.ts'), content);
}
