import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = app.get(ConfigService);
  const port = parseInt(process.env.PORT ?? config.get<string>('APP_PORT') ?? '3001', 10);

  await app.listen(port);
}
bootstrap();
