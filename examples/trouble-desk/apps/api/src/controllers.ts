import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  applyDecorators,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiCookieAuth,
  ApiHeader,
  ApiOperation,
  ApiTags,
  ApiConsumes,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { MikroORM } from '@mikro-orm/postgresql';
import { randomBytes } from 'node:crypto';
import { DATABASE } from './database';
import {
  AuthGuard,
  type AuthRequest,
  hashToken,
  passwordMatches,
  profile,
  hashPassword,
} from './auth';
import { Session, User } from './entities';
import { fail } from './domain';
import { z } from 'zod';
import type { SchemaObject } from '@nestjs/swagger';
import * as schemas from './schemas';
import { loginSchema } from './schemas';
import { TicketsService } from './tickets.service';
import { SupportService } from './support.service';
import { FilesService } from './files.service';
import { OidcService, oidcEnabled, sessionCookie } from './oidc';
function Command(schema: z.ZodType) {
  return applyDecorators(
    ApiHeader({ name: 'Idempotency-Key', required: true }),
    ApiHeader({ name: 'If-Match', required: true }),
    ApiHeader({ name: 'X-CSRF-Token', required: true }),
    ApiBody({
      schema: z.toJSONSchema(schema, { target: 'openapi-3.0' }) as SchemaObject,
    }),
  );
}
const loginAttempts = new Map<string, { count: number; expires: number }>();
const dummyHash = hashPassword('invalid-login-timing-padding');
@ApiTags('session')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject(DATABASE) private orm: MikroORM,
    @Inject(OidcService) private oidc: OidcService,
  ) {}
  @Get('config') config() {
    return {
      mode: oidcEnabled()
        ? 'oidc'
        : process.env.DEMO_MODE === 'true'
          ? 'demo'
          : 'unavailable',
    };
  }
  @Get('login') begin(@Res() res: Response) {
    return this.oidc.begin(res);
  }
  @Get('callback') callback(@Req() req: Request, @Res() res: Response) {
    return this.oidc.callback(req, res);
  }
  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Local development sign-in; disabled outside demo mode',
  })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', format: 'password' },
      },
    },
  })
  async login(
    @Body() body: unknown,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    if (
      process.env.DEMO_MODE !== 'true' ||
      process.env.NODE_ENV === 'production'
    )
      fail(
        503,
        'identity_not_configured',
        'Configure organizational authentication before production use.',
      );
    const data = loginSchema.parse(body);
    const ip = req.ip ?? 'local';
    const now = Date.now();
    for (const [key, value] of loginAttempts)
      if (value.expires < now) loginAttempts.delete(key);
    const attempts = loginAttempts.get(ip) ?? {
      count: 0,
      expires: now + 60000,
    };
    attempts.count++;
    loginAttempts.set(ip, attempts);
    if (attempts.count > 10)
      fail(
        429,
        'login_throttled',
        'Too many sign-in attempts. Try again in a minute.',
      );
    const em = this.orm.em.fork();
    const user = await em.findOne(User, {
      email: data.email.toLowerCase(),
      active: true,
    });
    if (
      !passwordMatches(data.password, user?.passwordHash ?? dummyHash) ||
      !user
    )
      fail(401, 'invalid_credentials', 'Email or password is incorrect.');
    const token = randomBytes(32).toString('base64url');
    const csrf = randomBytes(32).toString('base64url');
    if (typeof req.cookies?.desk_session === 'string')
      await em.nativeDelete(Session, {
        tokenHash: hashToken(req.cookies.desk_session),
      });
    em.persist(
      em.create(Session, {
        userId: user.id,
        tokenHash: hashToken(token),
        csrf,
        expiresAt: new Date(now + 8 * 3600000),
      }),
    );
    await em.flush();
    sessionCookie(res, token);
    return { ok: true };
  }
  @Get('me') @UseGuards(AuthGuard) me(@Req() req: AuthRequest) {
    return profile(req.actor);
  }
  @Post('logout') @UseGuards(AuthGuard) @HttpCode(200) async logout(
    @Req() req: AuthRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.orm.em.fork().nativeDelete(Session, {
      tokenHash: hashToken(req.cookies.desk_session),
    });
    res.clearCookie('desk_session', { path: '/api' });
    return { ok: true };
  }
}
@ApiTags('tickets')
@ApiCookieAuth()
@UseGuards(AuthGuard)
@Controller('tickets')
export class TicketsController {
  constructor(
    @Inject(TicketsService) private tickets: TicketsService,
    @Inject(FilesService) private files: FilesService,
  ) {}
  @Get() list(@Req() r: AuthRequest, @Query() q: Record<string, string>) {
    return this.tickets.list(r.actor, q);
  }
  @Get(':id') async get(
    @Req() r: AuthRequest,
    @Param('id') id: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const t = await this.tickets.get(r.actor, id);
    res.setHeader('ETag', `"${t.version}"`);
    return t;
  }
  @Post()
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['subject', 'description', 'categoryId'],
      properties: {
        subject: { type: 'string', maxLength: 200 },
        description: { type: 'string', maxLength: 10000 },
        categoryId: { type: 'string', format: 'uuid' },
        priority: {
          type: 'string',
          enum: ['Critical', 'High', 'Normal', 'Low'],
        },
      },
    },
  })
  async create(
    @Req() r: AuthRequest,
    @Body() b: unknown,
    @Headers('idempotency-key') key: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.tickets.create(r.actor, b, key);
    res.location(`/api/v1/tickets/${result.ticketId}`);
    return result;
  }
  @Post(':id/assignment') @HttpCode(200) @Command(schemas.assignTicket) assign(
    @Req() r: AuthRequest,
    @Param('id') id: string,
    @Body() b: unknown,
    @Headers('if-match') v: string,
    @Headers('idempotency-key') key: string,
  ) {
    return this.tickets.assign(r.actor, id, v, key, b);
  }
  @Post(':id/transitions')
  @HttpCode(200)
  @Command(schemas.transitionTicket)
  transition(
    @Req() r: AuthRequest,
    @Param('id') id: string,
    @Body() b: unknown,
    @Headers('if-match') v: string,
    @Headers('idempotency-key') key: string,
  ) {
    return this.tickets.transition(r.actor, id, v, key, b);
  }
  @Patch(':id') @Command(schemas.updateTicket) update(
    @Req() r: AuthRequest,
    @Param('id') id: string,
    @Body() b: unknown,
    @Headers('if-match') v: string,
    @Headers('idempotency-key') key: string,
  ) {
    return this.tickets.update(r.actor, id, v, key, b);
  }
  @Post(':id/comments') @HttpCode(200) @Command(schemas.commentTicket) comment(
    @Req() r: AuthRequest,
    @Param('id') id: string,
    @Body() b: unknown,
    @Headers('if-match') v: string,
    @Headers('idempotency-key') key: string,
  ) {
    return this.tickets.comment(r.actor, id, v, key, b);
  }
  @Get(':id/timeline') timeline(
    @Req() r: AuthRequest,
    @Param('id') id: string,
    @Query() q: Record<string, string>,
  ) {
    return this.tickets.timeline(r.actor, id, q);
  }
  @Get(':id/attachments') attachments(
    @Req() r: AuthRequest,
    @Param('id') id: string,
  ) {
    return this.files.list(r.actor, id);
  }
  @Post(':id/uploads')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 1 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        visibility: { type: 'string', enum: ['public', 'internal'] },
      },
    },
  })
  upload(
    @Req() r: AuthRequest,
    @Param('id') id: string,
    @Body('visibility') visibility: unknown,
    @UploadedFile() file: Express.Multer.File,
    @Headers('if-match') v: string,
    @Headers('idempotency-key') key: string,
  ) {
    return this.files.upload(r.actor, id, v, key, visibility, file);
  }
}
@ApiCookieAuth()
@UseGuards(AuthGuard)
@Controller()
export class SupportController {
  constructor(
    @Inject(SupportService) private support: SupportService,
    @Inject(FilesService) private files: FilesService,
  ) {}
  @Get('directory') directory(@Req() r: AuthRequest) {
    return this.support.directory(r.actor);
  }
  @Get('notifications') notifications(@Req() r: AuthRequest) {
    return this.support.notifications(r.actor);
  }
  @Post('notifications/:id/read') @HttpCode(200) read(
    @Req() r: AuthRequest,
    @Param('id') id: string,
  ) {
    return this.support.readNotification(r.actor, id);
  }
  @Get('reports/tickets') reports(
    @Req() r: AuthRequest,
    @Query() q: Record<string, string>,
  ) {
    return this.support.report(r.actor, q);
  }
  @Get('admin') admin(@Req() r: AuthRequest) {
    return this.support.adminState(r.actor);
  }
  @Post('admin/commands') @HttpCode(200) command(
    @Req() r: AuthRequest,
    @Body() b: unknown,
  ) {
    return this.support.adminCommand(r.actor, b);
  }
  @Get('attachments/:id/download') async download(
    @Req() r: AuthRequest,
    @Param('id') id: string,
    @Res() res: Response,
  ) {
    const file = await this.files.download(r.actor, id);
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
    );
    res.type(file.type).send(file.data);
  }
}
