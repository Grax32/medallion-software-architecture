import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifyScanner } from './scanner-check';
import { verifyOidc } from './oidc-check';
import { localPostgres } from './local-postgres';
import { connect } from '../apps/api/src/database';
import { seed } from '../apps/api/src/seed';
import { createApp } from '../apps/api/src/app';
import { Jobs } from '../apps/api/src/jobs';
import {
  Attachment,
  Job,
  Membership,
  Notification,
  Session,
  TargetBreach,
  Ticket,
  User,
  WorkCycle,
} from '../apps/api/src/entities';
import { hashPassword } from '../apps/api/src/auth';

async function main() {
  process.env.NODE_ENV = 'test';
  process.env.DEMO_MODE = 'true';
  process.env.DEMO_PASSWORD = 'local-development-only';
  process.env.UPLOAD_DIR = await mkdtemp(join(tmpdir(), 'signal-files-'));
  const pg = await localPostgres();
  let orm: Awaited<ReturnType<typeof connect>> | undefined;
  let app: Awaited<ReturnType<typeof createApp>> | undefined;
  let checks = 0;
  const passed = (name: string) => {
    checks++;
    console.log(`PASS ${name}`);
  };
  try {
    orm = await connect();
    await orm.migrator.up();
    await orm.migrator.up();
    await seed(orm);
    await seed(orm);
    passed('migration and seed are repeatable');
    app = await createApp(orm);
    await app.listen(0, '127.0.0.1');
    const url = await app.getUrl();
    type Client = { cookie: string; csrf: string; id: string };
    async function request(
      client: Client | null,
      path: string,
      method = 'GET',
      body?: unknown,
      version?: number,
      key = randomUUID(),
    ) {
      const headers: Record<string, string> = {};
      if (client) {
        headers.Cookie = client.cookie;
        headers['X-CSRF-Token'] = client.csrf;
      }
      if (body) headers['Content-Type'] = 'application/json';
      if (method !== 'GET') headers['Idempotency-Key'] = key;
      if (version) headers['If-Match'] = String(version);
      const response = await fetch(`${url}/api/v1/${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await response.json();
      return { response, data };
    }
    async function login(email: string) {
      const r = await request(null, 'auth/login', 'POST', {
        email,
        password: 'local-development-only',
      });
      assert.equal(r.response.status, 200, JSON.stringify(r.data));
      const cookie = r.response.headers.get('set-cookie')!.split(';')[0];
      const client = { cookie, csrf: '', id: '' };
      const me = await request(client, 'auth/me');
      assert.equal(me.response.status, 200);
      client.csrf = me.data.csrf;
      client.id = me.data.id;
      return client;
    }
    const requester = await login('requester@demo.local');
    const agent = await login('agent@demo.local');
    const lead = await login('lead@demo.local');
    const admin = await login('admin@demo.local');
    passed('session login, cookie authentication, and profiles');
    const noCsrf = await fetch(`${url}/api/v1/auth/logout`, {
      method: 'POST',
      headers: { Cookie: requester.cookie },
    });
    assert.equal(noCsrf.status, 403);
    const noAuth = await request(null, 'tickets');
    assert.equal(noAuth.response.status, 401);
    passed('unauthenticated and CSRF requests rejected');
    const directory = (await request(requester, 'directory')).data;
    assert.equal(directory.users.length, 0);
    const categoryId = directory.categories[0].id;
    const teamId = directory.teams[0].id;
    const body = {
      subject: 'Cannot connect to VPN',
      description: 'Connection times out when working remotely.',
      categoryId,
      priority: 'High',
    };
    const key = randomUUID();
    const [one, two] = await Promise.all([
      request(requester, 'tickets', 'POST', body, undefined, key),
      request(requester, 'tickets', 'POST', body, undefined, key),
    ]);
    assert.equal(one.response.status, 201, JSON.stringify(one.data));
    assert.equal(two.response.status, 201);
    assert.equal(one.data.id, two.data.id);
    let ticket = one.data;
    assert.equal(await orm.em.fork().count(Ticket, {}), 1);
    assert.equal(
      (
        await request(
          requester,
          'tickets',
          'POST',
          { ...body, subject: 'Other' },
          undefined,
          key,
        )
      ).response.status,
      409,
    );
    passed(
      'simultaneous idempotent creation commits once; mismatched retry rejected',
    );
    assert.equal(
      (await request(admin, `tickets/${ticket.id}`)).response.status,
      404,
    );
    assert.equal(
      (await request(requester, 'reports/tickets')).response.status,
      403,
    );
    const stranger = orm.em.fork().create(User, {
      email: 'stranger@demo.local',
      name: 'Stranger',
      passwordHash: hashPassword('local-development-only'),
    });
    await orm.em.fork().persistAndFlush(stranger);
    const other = await login(stranger.email);
    assert.equal(
      (await request(other, `tickets/${ticket.id}`)).response.status,
      404,
    );
    assert.equal((await request(other, 'tickets')).data.items.length, 0);
    passed('requester, unrelated user, and admin-only access boundaries');
    assert.equal(
      (
        await request(
          requester,
          `tickets/${ticket.id}/comments`,
          'POST',
          { body: 'secret', visibility: 'internal' },
          ticket.version,
        )
      ).response.status,
      403,
    );
    const note = await request(
      agent,
      `tickets/${ticket.id}/comments`,
      'POST',
      { body: 'Private diagnostic token', visibility: 'internal' },
      ticket.version,
    );
    assert.equal(note.response.status, 200, JSON.stringify(note.data));
    ticket = note.data;
    assert.ok(
      !(
        await request(requester, `tickets/${ticket.id}/timeline`)
      ).data.items.some((e: any) => e.body.includes('Private')),
    );
    assert.ok(
      (await request(agent, `tickets/${ticket.id}/timeline`)).data.items.some(
        (e: any) => e.body.includes('Private'),
      ),
    );
    passed('internal note denied and omitted from requester timeline');
    const assignment = {
      teamId,
      ownerId: agent.id,
      reason: 'Agent taking ownership',
    };
    const assigned = await request(
      agent,
      `tickets/${ticket.id}/assignment`,
      'POST',
      assignment,
      ticket.version,
    );
    assert.equal(assigned.response.status, 200, JSON.stringify(assigned.data));
    ticket = assigned.data;
    assert.equal(ticket.status, 'Assigned');
    const stale = await request(
      agent,
      `tickets/${ticket.id}/transitions`,
      'POST',
      { action: 'start' },
      1,
    );
    assert.equal(stale.response.status, 412);
    const raceKey = randomUUID();
    const [startA, startB] = await Promise.all([
      request(
        agent,
        `tickets/${ticket.id}/transitions`,
        'POST',
        { action: 'start' },
        ticket.version,
        raceKey,
      ),
      request(
        agent,
        `tickets/${ticket.id}/transitions`,
        'POST',
        { action: 'start' },
        ticket.version,
        raceKey,
      ),
    ]);
    assert.equal(startA.response.status, 200, JSON.stringify(startA.data));
    assert.equal(startA.data.version, startB.data.version);
    ticket = startA.data;
    passed('agent claim, stale version rejection, and transition replay');
    const [commentA, commentB] = await Promise.all([
      request(
        agent,
        `tickets/${ticket.id}/comments`,
        'POST',
        { body: 'Investigating now.', visibility: 'public' },
        ticket.version,
      ),
      request(
        agent,
        `tickets/${ticket.id}/comments`,
        'POST',
        { body: 'Competing update.', visibility: 'public' },
        ticket.version,
      ),
    ]);
    assert.deepEqual(
      [commentA.response.status, commentB.response.status].sort(),
      [200, 412],
    );
    ticket = (commentA.response.status === 200 ? commentA : commentB).data;
    assert.ok(ticket.cycle.respondedAt);
    passed(
      'concurrent different mutations reject a stale write without losing the winner',
    );
    assert.equal(
      (
        await request(
          agent,
          `tickets/${ticket.id}/transitions`,
          'POST',
          { action: 'resolve' },
          ticket.version,
        )
      ).response.status,
      422,
    );
    const resolved = await request(
      agent,
      `tickets/${ticket.id}/transitions`,
      'POST',
      {
        action: 'resolve',
        summary: 'VPN profile refreshed.',
        resolutionCode: 'Fixed',
      },
      ticket.version,
    );
    assert.equal(resolved.response.status, 200, JSON.stringify(resolved.data));
    ticket = resolved.data;
    assert.equal(ticket.status, 'Resolved');
    ticket = (
      await request(
        requester,
        `tickets/${ticket.id}/transitions`,
        'POST',
        { action: 'close', reason: 'Connection restored.' },
        ticket.version,
      )
    ).data;
    assert.equal(ticket.status, 'Closed');
    assert.equal(
      (
        await request(
          requester,
          `tickets/${ticket.id}/comments`,
          'POST',
          { body: 'Late comment', visibility: 'public' },
          ticket.version,
        )
      ).response.status,
      409,
    );
    ticket = (
      await request(
        requester,
        `tickets/${ticket.id}/transitions`,
        'POST',
        { action: 'reopen', reason: 'Problem returned.' },
        ticket.version,
      )
    ).data;
    assert.equal(ticket.status, 'Assigned');
    assert.equal(ticket.cycle.number, 2);
    assert.equal(
      await orm.em.fork().count(WorkCycle, { ticketId: ticket.id }),
      2,
    );
    passed(
      'resolution requirements, confirmation, closed immutability, and preserved reopen cycles',
    );
    const jobs = new Jobs(orm);
    while (await jobs.processOne()) {}
    const noticeCount = await orm.em.fork().count(Notification, {});
    assert.ok(noticeCount > 0);
    await jobs.tick();
    while (await jobs.processOne()) {}
    assert.equal(await orm.em.fork().count(Notification, {}), noticeCount);
    passed('outbox processing delivers notifications without duplicate sends');
    const cycle = await orm.em
      .fork()
      .findOneOrFail(WorkCycle, { ticketId: ticket.id, number: 2 });
    await orm.em.fork().nativeUpdate(
      WorkCycle,
      { id: cycle.id },
      {
        responseDue: new Date(Date.now() - 2000),
        resolutionDue: new Date(Date.now() - 1000),
      },
    );
    await jobs.tick();
    while (await jobs.processOne()) {}
    const breaches = await orm.em
      .fork()
      .count(TargetBreach, { cycleId: cycle.id });
    assert.equal(breaches, 2);
    const escalationCount = await orm.em
      .fork()
      .count(Notification, { kind: { $like: '%target overdue' } });
    await jobs.tick();
    while (await jobs.processOne()) {}
    assert.equal(
      await orm.em
        .fork()
        .count(Notification, { kind: { $like: '%target overdue' } }),
      escalationCount,
    );
    passed(
      'overdue targets generate one breach and deduplicated escalation per target/team',
    );
    const report = await request(lead, 'reports/tickets');
    assert.equal(report.response.status, 200, JSON.stringify(report.data));
    assert.equal(report.data.created, 1);
    assert.equal(report.data.backlog, 1);
    assert.equal(report.data.resolution.initial.count, 1);
    assert.equal(report.data.compliance.response.breached, 1);
    passed(
      'report fixtures reconcile initial resolution and reopened breaches',
    );
    assert.equal(
      (
        await request(admin, 'admin/commands', 'POST', {
          type: 'membership',
          teamId,
          userId: lead.id,
          role: 'remove',
        })
      ).response.status,
      409,
    );
    assert.equal(
      (
        await request(admin, 'admin/commands', 'POST', {
          type: 'active',
          entity: 'user',
          id: agent.id,
          active: false,
        })
      ).response.status,
      409,
    );
    assert.equal(
      (
        await request(admin, 'admin/commands', 'POST', {
          type: 'admin',
          userId: admin.id,
          admin: false,
        })
      ).response.status,
      403,
    );
    passed('last-lead, owner-deactivation, and self-role-change safeguards');
    await request(admin, 'admin/commands', 'POST', {
      type: 'team',
      name: 'Network support',
    });
    let state = (await request(admin, 'admin')).data;
    const destination = state.teams.find(
      (t: any) => t.name === 'Network support',
    );
    await request(admin, 'admin/commands', 'POST', {
      type: 'membership',
      teamId: destination.id,
      userId: other.id,
      role: 'lead',
    });
    const transferred = await request(
      lead,
      `tickets/${ticket.id}/assignment`,
      'POST',
      {
        teamId: destination.id,
        ownerId: other.id,
        reason: 'Network specialists needed',
      },
      ticket.version,
    );
    assert.equal(
      transferred.response.status,
      200,
      JSON.stringify(transferred.data),
    );
    ticket = transferred.data;
    assert.equal(
      (await request(agent, `tickets/${ticket.id}`)).response.status,
      404,
    );
    assert.equal(
      (await request(requester, `tickets/${ticket.id}`)).response.status,
      200,
    );
    passed(
      'transfer revokes source-team access while preserving requester access',
    );
    // The new lead's session derives fresh membership on every request.
    assert.equal(
      (await request(other, `tickets/${ticket.id}`)).response.status,
      200,
    );
    const form = new FormData();
    form.append(
      'file',
      new Blob(['Private network diagnostics'], { type: 'text/plain' }),
      'diagnostics.txt',
    );
    form.append('visibility', 'internal');
    const uploaded = await fetch(`${url}/api/v1/tickets/${ticket.id}/uploads`, {
      method: 'POST',
      headers: {
        Cookie: other.cookie,
        'X-CSRF-Token': other.csrf,
        'If-Match': String(ticket.version),
        'Idempotency-Key': randomUUID(),
      },
      body: form,
    });
    const upload = await uploaded.json();
    assert.equal(uploaded.status, 201, JSON.stringify(upload));
    assert.equal(
      (await request(requester, `tickets/${ticket.id}/attachments`)).data
        .length,
      0,
    );
    assert.equal(
      (await request(requester, `attachments/${upload.id}/download`)).response
        .status,
      404,
    );
    assert.equal(
      (await request(other, `attachments/${upload.id}/download`)).response
        .status,
      409,
    );
    const scanJob = await orm.em.fork().findOneOrFail(Job, {
      kind: 'scan',
      payload: { attachmentId: upload.id },
    });
    process.env.CLAMAV_PORT = '1';
    while (await jobs.processOne()) {}
    const retried = await orm.em.fork().findOneOrFail(Job, { id: scanJob.id });
    assert.equal(retried.attempts, 1);
    assert.equal(
      (await orm.em.fork().findOneOrFail(Attachment, { id: upload.id })).state,
      'pending',
    );
    passed(
      'internal files remain hidden and quarantined when scanner fails; scan job retries',
    );
    await verifyScanner(orm, jobs, upload.id, scanJob.id, url, other.cookie);
    passed(
      'scanner protocol handles clean/rejected results and permits authenticated non-cacheable download only after a clean scan',
    );
    await orm.em
      .fork()
      .nativeUpdate(
        Ticket,
        { id: ticket.id },
        { status: 'Resolved', resolvedAt: new Date(Date.now() - 8 * 86400000) },
      );
    await orm.em
      .fork()
      .nativeUpdate(
        WorkCycle,
        { id: cycle.id },
        { resolvedAt: new Date(Date.now() - 8 * 86400000) },
      );
    await jobs.tick();
    assert.equal(
      (await orm.em.fork().findOneOrFail(Ticket, { id: ticket.id })).status,
      'Closed',
    );
    passed('worker automatically closes continuously resolved tickets');
    const sessions = await orm.em.fork().count(Session, {});
    await request(requester, 'auth/logout', 'POST');
    assert.equal((await request(requester, 'tickets')).response.status, 401);
    assert.equal(await orm.em.fork().count(Session, {}), sessions - 1);
    passed('logout invalidates the server-side session');
    const critical = (
      await request(lead, 'tickets', 'POST', {
        ...body,
        subject: 'Critical follow-up',
        priority: 'Critical',
      })
    ).data;
    const low = (
      await request(lead, 'tickets', 'POST', {
        ...body,
        subject: 'Low follow-up',
        priority: 'Low',
      })
    ).data;
    const pageOne = await request(lead, 'tickets?limit=1');
    assert.equal(pageOne.data.items[0].id, critical.id);
    assert.ok(pageOne.data.nextCursor);
    const pageTwo = await request(
      lead,
      'tickets?limit=1&cursor=' + pageOne.data.nextCursor,
    );
    assert.equal(pageTwo.data.items[0].id, low.id);
    const adjusted = await request(
      lead,
      `tickets/${critical.id}`,
      'PATCH',
      { priority: 'Normal', reason: 'Impact reassessed' },
      critical.version,
    );
    assert.equal(adjusted.response.status, 200);
    const adjustedCycle = await orm.em
      .fork()
      .findOneOrFail(WorkCycle, { ticketId: critical.id, number: 1 });
    assert.equal(
      +adjustedCycle.responseDue - +adjustedCycle.createdAt,
      86400000,
    );
    passed(
      'priority-ordered cursor pagination and priority target recalculation from original cycle start',
    );
    await verifyOidc(app, orm, url);
    passed(
      'OIDC signed identity, PKCE, state/nonce/signature validation, one-time flow, and subject-only provisioning',
    );
    console.log(`\n${checks} PostgreSQL/API integration scenarios passed.`);
  } finally {
    if (app) await app.close();
    if (orm) await orm.close();
    await pg.stop();
    await rm(process.env.UPLOAD_DIR!, { recursive: true, force: true });
  }
}
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
