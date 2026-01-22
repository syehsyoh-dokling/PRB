import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: ['http://localhost:3000','http://localhost:3001'],
    methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type','Authorization'],
    credentials: true,
  });

  const config = app.get(ConfigService);
  const port = parseInt(process.env.PORT ?? config.get<string>('APP_PORT') ?? '3001', 10);

  await app.listen(port);
}
bootstrap();


