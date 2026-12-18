import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { MikroORM } from '@mikro-orm/postgresql';
import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import type { Request } from 'express';
import { DATABASE } from './database';
import { Membership, Session, Team, User } from './entities';
import { fail } from './domain';
export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}
export function passwordMatches(password: string, stored: string) {
  const [salt, hash] = stored.split(':');
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export interface Actor {
  user: User;
  memberships: Membership[];
  csrf: string;
}
export type AuthRequest = Request & { actor: Actor };
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(DATABASE) private readonly orm: MikroORM) {}
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    const token = req.cookies?.desk_session;
    if (typeof token !== 'string')
      fail(401, 'unauthenticated', 'Sign in to continue.');
    const em = this.orm.em.fork();
    const session = await em.findOne(Session, {
      tokenHash: hashToken(token),
      expiresAt: { $gt: new Date() },
    });
    if (!session)
      fail(401, 'unauthenticated', 'Your session expired. Sign in again.');
    const user = await em.findOne(User, { id: session.userId, active: true });
    if (!user) fail(401, 'unauthenticated', 'Your account is unavailable.');
    if (
      !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      req.headers['x-csrf-token'] !== session.csrf
    )
      fail(403, 'csrf', 'Refresh the page before submitting.');
    req.actor = {
      user,
      csrf: session.csrf,
      memberships: await em.find(Membership, {
        userId: user.id,
        teamId: {
          $in: (await em.find(Team, { active: true })).map((t) => t.id),
        },
      }),
    };
    return true;
  }
}
export const profile = (actor: Actor) => ({
  id: actor.user.id,
  name: actor.user.name,
  email: actor.user.email,
  admin: actor.user.admin,
  csrf: actor.csrf,
  memberships: actor.memberships.map((m) => ({
    teamId: m.teamId,
    role: m.role,
  })),
});
