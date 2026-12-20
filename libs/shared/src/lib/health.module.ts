import { Controller, DynamicModule, Get, Module } from '@nestjs/common';

@Module({})
export class HealthModule {
  static register(serviceName: string): DynamicModule {
    @Controller('health')
    class ServiceHealthController {
      @Get()
      check() {
        return { status: 'ok', service: serviceName };
      }
    }

    return {
      module: HealthModule,
      controllers: [ServiceHealthController],
    };
  }
}
