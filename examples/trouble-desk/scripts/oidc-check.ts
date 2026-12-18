import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import type { MikroORM } from '@mikro-orm/postgresql';
import { OidcService } from '../apps/api/src/oidc';
import { User } from '../apps/api/src/entities';
export async function verifyOidc(
  app: INestApplication,
  orm: MikroORM,
  url: string,
) {
  const client = await import('openid-client');
  const { privateKey, publicKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
  const otherKey = generateKeyPairSync('rsa', {
    modulusLength: 2048,
  }).privateKey;
  let nonce = '';
  let challenge = '';
  let mode = 'valid';
  let issuer = '';
  const provider = createServer(async (req, res) => {
    if (req.url === '/jwks') {
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          keys: [
            {
              ...publicKey.export({ format: 'jwk' }),
              kid: 'test',
              alg: 'RS256',
              use: 'sig',
            },
          ],
        }),
      );
      return;
    }
    if (req.url === '/token') {
      let body = '';
      for await (const chunk of req) body += chunk;
      const params = new URLSearchParams(body);
      const actual = createHash('sha256')
        .update(params.get('code_verifier') ?? '')
        .digest('base64url');
      if (actual !== challenge) {
        res.writeHead(400).end(JSON.stringify({ error: 'invalid_grant' }));
        return;
      }
      const encode = (data: unknown) =>
        Buffer.from(JSON.stringify(data)).toString('base64url');
      const now = Math.floor(Date.now() / 1000);
      const payload = {
        iss: issuer,
        sub: mode === 'unknown' ? 'unprovisioned-subject' : 'oidc-requester',
        aud: 'signal-client',
        iat: now,
        exp: now + 300,
        nonce: mode === 'nonce' ? 'wrong-nonce' : nonce,
        email: 'requester@demo.local',
      };
      const unsigned = `${encode({ alg: 'RS256', kid: 'test' })}.${encode(payload)}`;
      const jwt = `${unsigned}.${sign('RSA-SHA256', Buffer.from(unsigned), mode === 'signature' ? otherKey : privateKey).toString('base64url')}`;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          access_token: 'test-access',
          token_type: 'Bearer',
          id_token: jwt,
        }),
      );
      return;
    }
    res.writeHead(404).end();
  });
  await new Promise<void>((r) => provider.listen(0, '127.0.0.1', r));
  const address = provider.address();
  if (!address || typeof address === 'string')
    throw new Error('No OIDC test port');
  issuer = `http://127.0.0.1:${address.port}`;
  const saved = {
    issuer: process.env.OIDC_ISSUER,
    id: process.env.OIDC_CLIENT_ID,
    secret: process.env.OIDC_CLIENT_SECRET,
    origin: process.env.APP_ORIGIN,
  };
  process.env.OIDC_ISSUER = issuer;
  process.env.OIDC_CLIENT_ID = 'signal-client';
  process.env.OIDC_CLIENT_SECRET = 'test-secret';
  process.env.APP_ORIGIN = url;
  const config = new client.Configuration(
    {
      issuer,
      authorization_endpoint: issuer + '/authorize',
      token_endpoint: issuer + '/token',
      jwks_uri: issuer + '/jwks',
    },
    'signal-client',
    'test-secret',
  );
  client.allowInsecureRequests(config);
  client.enableNonRepudiationChecks(config);
  Object.assign(app.get(OidcService), {
    configuration: Promise.resolve(config),
  });
  try {
    await orm.em
      .fork()
      .nativeUpdate(
        User,
        { email: 'requester@demo.local' },
        { identitySubject: 'oidc-requester' },
      );
    async function begin() {
      const r = await fetch(url + '/api/v1/auth/login', { redirect: 'manual' });
      assert.equal(r.status, 302);
      const location = new URL(r.headers.get('location')!);
      nonce = location.searchParams.get('nonce')!;
      challenge = location.searchParams.get('code_challenge')!;
      assert.equal(location.searchParams.get('code_challenge_method'), 'S256');
      return {
        cookie: r.headers.get('set-cookie')!.split(';')[0],
        state: location.searchParams.get('state')!,
      };
    }
    async function callback(
      flow: Awaited<ReturnType<typeof begin>>,
      state = flow.state,
    ) {
      return fetch(
        `${url}/api/v1/auth/callback?code=test-code&state=${state}`,
        { headers: { Cookie: flow.cookie }, redirect: 'manual' },
      );
    }
    const wrong = await begin();
    assert.equal((await callback(wrong, 'wrong-state')).status, 401);
    assert.equal((await callback(wrong)).status, 400);
    mode = 'valid';
    const good = await begin();
    const loggedIn = await callback(good);
    assert.equal(loggedIn.status, 302);
    const cookie = loggedIn.headers
      .get('set-cookie')!
      .split(',')
      .find((s) => s.trim().startsWith('desk_session='))!
      .trim()
      .split(';')[0];
    const me = await fetch(url + '/api/v1/auth/me', {
      headers: { Cookie: cookie },
    });
    assert.equal(me.status, 200);
    assert.equal((await me.json()).email, 'requester@demo.local');
    assert.equal((await callback(good)).status, 400);
    for (const invalid of ['nonce', 'signature', 'unknown']) {
      mode = invalid;
      const flow = await begin();
      assert.equal(
        (await callback(flow)).status,
        invalid === 'unknown' ? 403 : 401,
        `Reject ${invalid}`,
      );
    }
  } finally {
    process.env.OIDC_ISSUER = saved.issuer ?? '';
    process.env.OIDC_CLIENT_ID = saved.id ?? '';
    process.env.OIDC_CLIENT_SECRET = saved.secret ?? '';
    if (saved.origin) process.env.APP_ORIGIN = saved.origin;
    else delete process.env.APP_ORIGIN;
    await new Promise<void>((r) => provider.close(() => r()));
  }
}
