import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');
  
  // Enable CORS for the Next.js client
  app.enableCors({ 
    origin: process.env.CLIENT_URL || 'http://localhost:3000', 
    credentials: true,
  });

  // Use global pipes for DTO validation
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');
  logger.log(`🚀 Server is running on: http://localhost:${port}`);
}
bootstrap();