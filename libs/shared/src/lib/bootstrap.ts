import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { config } from 'dotenv';
import { join } from 'path';
import { ApiExceptionFilter, TransformResponseInterceptor } from './response';

export function loadWorkspaceEnv(): void {
  config({ path: join(process.cwd(), '.env') });
}

export function configureHttpApp(
  app: Awaited<ReturnType<typeof NestFactory.create>>,
): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new TransformResponseInterceptor());
  app.useGlobalFilters(new ApiExceptionFilter());
}

export async function bootstrapService(
  appModule: Parameters<typeof NestFactory.create>[0],
  serviceName: string,
  portEnvVar: string,
  defaultPort: number,
): Promise<void> {
  loadWorkspaceEnv();

  const app = await NestFactory.create(appModule);
  configureHttpApp(app);

  const port = Number(process.env[portEnvVar] ?? defaultPort);
  await app.listen(port);

  Logger.log(`${serviceName} running at http://localhost:${port}/api/health`);
}
