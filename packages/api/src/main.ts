import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { json } from "express";
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    exposedHeaders: ["Content-Disposition", "X-Export-Count", "X-Export-Total", "X-Export-Truncated"],
  });
  app.use("/api/admin/catalog", json({ limit: "20mb" }));
  app.use("/api/admin/ratings", json({ limit: "6mb" }));
  // Nest detects the scoped JSON parsers and skips its default parser.
  app.use(json({ limit: "100kb" }));
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(Number(process.env.PORT ?? 3001),process.env.API_HOST??'0.0.0.0');
}
bootstrap();
