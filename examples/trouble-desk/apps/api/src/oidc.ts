import { Injectable, Inject } from '@nestjs/common';
import type { Request, Response } from 'express';
import { MikroORM } from '@mikro-orm/postgresql';
import { LockMode } from '@mikro-orm/core';
import { randomBytes } from 'node:crypto';
import { DATABASE } from './database';
import { LoginFlow, Session, User } from './entities';
import { hashToken } from './auth';
import { fail } from './domain';
const clientLibrary = () => import('openid-client');
export const oidcEnabled = () =>
  !!process.env.OIDC_ISSUER &&
  !!process.env.OIDC_CLIENT_ID &&
  !!process.env.OIDC_CLIENT_SECRET;
export function sessionCookie(res: Response, token: string) {
  res.cookie('desk_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure:
      process.env.NODE_ENV === 'production' ||
      process.env.COOKIE_SECURE === 'true',
    path: '/api',
    maxAge: 8 * 3600000,
  });
}
@Injectable()
export class OidcService {
  private configuration?: Promise<
    Awaited<ReturnType<Awaited<ReturnType<typeof clientLibrary>>['discovery']>>
  >;
  constructor(@Inject(DATABASE) private orm: MikroORM) {}
  private async config() {
    if (!oidcEnabled())
      fail(
        503,
        'identity_not_configured',
        'Organizational sign-in is not configured.',
      );
    if (!this.configuration) {
      this.configuration = (async () => {
        const client = await clientLibrary();
        const config = await client.discovery(
          new URL(process.env.OIDC_ISSUER!),
          process.env.OIDC_CLIENT_ID!,
          process.env.OIDC_CLIENT_SECRET!,
        );
        client.enableNonRepudiationChecks(config);
        return config;
      })();
      this.configuration.catch(() => {
        this.configuration = undefined;
      });
    }
    return this.configuration;
  }
  async begin(res: Response) {
    const client = await clientLibrary();
    const config = await this.config();
    const verifier = client.randomPKCECodeVerifier();
    const state = client.randomState();
    const nonce = client.randomNonce();
    const token = randomBytes(32).toString('base64url');
    const em = this.orm.em.fork();
    em.persist(
      em.create(LoginFlow, {
        tokenHash: hashToken(token),
        state,
        nonce,
        verifier,
        expiresAt: new Date(Date.now() + 600000),
      }),
    );
    await em.flush();
    res.cookie('desk_login', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure:
        process.env.NODE_ENV === 'production' ||
        process.env.COOKIE_SECURE === 'true',
      path: '/api/v1/auth',
      maxAge: 600000,
    });
    const url = client.buildAuthorizationUrl(config, {
      redirect_uri: new URL('/api/v1/auth/callback', process.env.APP_ORIGIN!)
        .href,
      scope: 'openid profile email',
      code_challenge: await client.calculatePKCECodeChallenge(verifier),
      code_challenge_method: 'S256',
      state,
      nonce,
    });
    res.redirect(url.href);
  }
  async callback(req: Request, res: Response) {
    const cookie = req.cookies?.desk_login;
    res.clearCookie('desk_login', { path: '/api/v1/auth' });
    if (typeof cookie !== 'string')
      fail(400, 'login_expired', 'Start sign-in again.');
    const flow = await this.orm.em.fork().transactional(async (em) => {
      const record = await em.findOne(
        LoginFlow,
        { tokenHash: hashToken(cookie), expiresAt: { $gt: new Date() } },
        { lockMode: LockMode.PESSIMISTIC_WRITE },
      );
      if (!record) fail(400, 'login_expired', 'Start sign-in again.');
      const copy = {
        state: record.state,
        nonce: record.nonce,
        verifier: record.verifier,
      };
      em.remove(record);
      return copy;
    });
    const client = await clientLibrary();
    const config = await this.config();
    let subject: string;
    try {
      const tokens = await client.authorizationCodeGrant(
        config,
        new URL(req.originalUrl, process.env.APP_ORIGIN!),
        {
          pkceCodeVerifier: flow.verifier,
          expectedState: flow.state,
          expectedNonce: flow.nonce,
          idTokenExpected: true,
        },
      );
      const claims = tokens.claims();
      if (!claims?.sub) throw new Error('Subject missing');
      subject = claims.sub;
    } catch {
      fail(
        401,
        'identity_verification_failed',
        'Sign-in could not be verified. Start again.',
      );
    }
    const em = this.orm.em.fork();
    const user = await em.findOne(User, {
      identitySubject: subject,
      active: true,
    });
    if (!user)
      fail(
        403,
        'account_not_provisioned',
        'Ask your administrator to provision your organizational account.',
      );
    const token = randomBytes(32).toString('base64url');
    if (typeof req.cookies?.desk_session === 'string')
      await em.nativeDelete(Session, {
        tokenHash: hashToken(req.cookies.desk_session),
      });
    em.persist(
      em.create(Session, {
        userId: user.id,
        tokenHash: hashToken(token),
        csrf: randomBytes(32).toString('base64url'),
        expiresAt: new Date(Date.now() + 8 * 3600000),
      }),
    );
    await em.flush();
    sessionCookie(res, token);
    res.redirect('/');
  }
}
