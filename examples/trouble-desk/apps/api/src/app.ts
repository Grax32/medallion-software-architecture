import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Module,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ZodError } from 'zod';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { randomUUID } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { MikroORM } from '@mikro-orm/postgresql';
import { DATABASE } from './database';
import {
  AuthController,
  SupportController,
  TicketsController,
} from './controllers';
import { AuthGuard } from './auth';
import { TicketsService } from './tickets.service';
import { FilesService } from './files.service';
import { OidcService, oidcEnabled } from './oidc';
import { SupportService } from './support.service';
@Catch()
class Errors implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const correlationId = randomUUID();
    if (error instanceof ZodError)
      return res.status(422).json({
        code: 'validation',
        message: 'Check the submitted fields.',
        fields: error.issues,
        correlationId,
      });
    if (error instanceof HttpException) {
      const result = error.getResponse();
      return res.status(error.getStatus()).json({
        ...(typeof result === 'string' ? { message: result } : result),
        correlationId,
      });
    }
    const code = (error as { code?: string })?.code;
    if (code === '23505')
      return res.status(409).json({
        code: 'conflict',
        message: 'This record already exists.',
        correlationId,
      });
    if (error instanceof SyntaxError)
      return res.status(400).json({
        code: 'invalid_json',
        message: 'The request is malformed.',
        correlationId,
      });
    console.error({
      correlationId,
      error: error instanceof Error ? error.name : 'UnknownError',
    });
    return res.status(500).json({
      code: 'internal_error',
      message: 'The request could not be completed.',
      correlationId,
    });
  }
}
export async function createApp(orm: MikroORM) {
  if (
    process.env.NODE_ENV === 'production' &&
    (!oidcEnabled() ||
      process.env.DEMO_MODE === 'true' ||
      !process.env.APP_ORIGIN?.startsWith('https://'))
  )
    throw new Error(
      'Production requires OIDC, an HTTPS APP_ORIGIN, and DEMO_MODE=false. See README.',
    );
  if (oidcEnabled() && !process.env.APP_ORIGIN)
    throw new Error('APP_ORIGIN is required for organizational sign-in.');
  @Module({
    controllers: [AuthController, TicketsController, SupportController],
    providers: [
      { provide: DATABASE, useValue: orm },
      AuthGuard,
      TicketsService,
      FilesService,
      SupportService,
      OidcService,
    ],
  })
  class AppModule {}
  const app = await NestFactory.create(AppModule, {
    logger: process.env.NODE_ENV === 'test' ? false : ['error', 'warn', 'log'],
  });
  app.use(helmet());
  app.use(cookieParser());
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    if (
      !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      req.headers.origin &&
      req.headers.origin !== (process.env.APP_ORIGIN ?? 'http://localhost:4200')
    )
      return res
        .status(403)
        .json({ code: 'origin', message: 'Request origin is not permitted.' });
    next();
  });
  app.useGlobalFilters(new Errors());
  app.setGlobalPrefix('api/v1');
  const spec = SwaggerModule.createDocument(
    app,
    new DocumentBuilder()
      .setTitle('Signal trouble desk')
      .setVersion('0.1.0')
      .addCookieAuth('desk_session')
      .build(),
  );
  SwaggerModule.setup('docs', app, spec);
  const server = app.getHttpAdapter().getInstance();
  server.get('/api/health/live', (_req: Request, res: Response) =>
    res.json({ status: 'ok' }),
  );
  server.get('/api/health/ready', async (_req: Request, res: Response) => {
    try {
      await orm.em.fork().execute('select 1');
      res.json({ status: 'ok' });
    } catch {
      res.status(503).json({ status: 'unavailable' });
    }
  });
  return app;
}
