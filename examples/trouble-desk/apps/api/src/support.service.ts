import { randomBytes } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { MikroORM } from '@mikro-orm/postgresql';
import { LockMode } from '@mikro-orm/core';
import { z } from 'zod';
import { DATABASE } from './database';
import { type Actor, hashPassword } from './auth';
import {
  Category,
  ConfigEvent,
  Membership,
  Notification,
  PolicyVersion,
  Team,
  Ticket,
  User,
  WorkCycle,
  TargetBreach,
} from './entities';
import { fail, percentile } from './domain';
import { policySchema, text, uuid } from './schemas';
import { TicketsService } from './tickets.service';
@Injectable()
export class SupportService {
  constructor(
    @Inject(DATABASE) private orm: MikroORM,
    @Inject(TicketsService) private tickets: TicketsService,
  ) {}
  async directory(actor: Actor) {
    const em = this.orm.em.fork();
    const memberships = await em.find(Membership, {});
    const users = actor.memberships.length
      ? await em.find(User, { active: true })
      : [];
    return {
      teams: (await em.find(Team, { active: true })).map((t) => ({
        id: t.id,
        name: t.name,
      })),
      categories: (await em.find(Category, { active: true })).map((c) => ({
        id: c.id,
        name: c.name,
      })),
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        teamIds: memberships
          .filter((m) => m.userId === u.id)
          .map((m) => m.teamId),
      })),
    };
  }
  async notifications(actor: Actor) {
    const em = this.orm.em.fork();
    const rows = await em.find(
      Notification,
      { recipientId: actor.user.id },
      { orderBy: { createdAt: 'desc' }, limit: 100 },
    );
    const tickets = await em.find(Ticket, {
      $and: [
        this.tickets.scope(actor),
        { id: { $in: rows.map((r) => r.ticketId) } },
      ],
    });
    const ids = new Set(tickets.map((t) => t.id));
    return rows
      .filter((r) => ids.has(r.ticketId))
      .map((r) => ({
        id: r.id,
        ticketId: r.ticketId,
        kind: r.kind,
        createdAt: r.createdAt,
        readAt: r.readAt,
      }));
  }
  async readNotification(actor: Actor, id: string) {
    const em = this.orm.em.fork();
    const n = await em.findOne(Notification, {
      id: uuid.parse(id),
      recipientId: actor.user.id,
    });
    if (!n) fail(404, 'not_found', 'Notification not found.');
    n.readAt ??= new Date();
    await em.flush();
    return { ok: true };
  }
  async report(actor: Actor, query: Record<string, string>) {
    const teamIds = actor.memberships
      .filter((m) => m.role === 'lead')
      .map((m) => m.teamId);
    if (!teamIds.length)
      fail(403, 'forbidden', 'Reports are available to team leads.');
    const selected = query.teamId ? [uuid.parse(query.teamId)] : teamIds;
    if (selected.some((id) => !teamIds.includes(id)))
      fail(403, 'forbidden', 'Choose an authorized team.');
    const end = query.end
      ? new Date(z.iso.datetime().parse(query.end))
      : new Date();
    const start = query.start
      ? new Date(z.iso.datetime().parse(query.start))
      : new Date(+end - 30 * 86400000);
    if (start >= end) fail(422, 'interval', 'Start must be before end.');
    return this.orm.em.fork().transactional(async (em) => {
      await em.execute('set transaction isolation level repeatable read');
      const now = new Date();
      const tickets = await em.find(Ticket, { teamId: { $in: selected } });
      const cycles = await em.find(WorkCycle, {
        ticketId: { $in: tickets.map((t) => t.id) },
      });
      const breaches = await em.find(TargetBreach, {
        cycleId: { $in: cycles.map((c) => c.id) },
      });
      const breached = new Set(breaches.map((b) => `${b.cycleId}/${b.target}`));
      const inRange = (d: Date) => d >= start && d < end;
      const started = cycles.filter((c) => inRange(c.createdAt));
      const eligible = cycles.filter(
        (c) =>
          !['Duplicate', 'Cancelled'].includes(c.resolutionCode ?? '') ||
          query.excludeNonWork !== 'true',
      );
      const stats = (values: number[]) => ({
        count: values.length,
        medianSeconds: percentile(values, 0.5),
        p90Seconds: percentile(values, 0.9),
      });
      const compliance = (target: 'response' | 'resolution') => {
        let met = 0,
          breachedCount = 0,
          pending = 0;
        for (const c of started) {
          const at = target === 'response' ? c.respondedAt : c.resolvedAt;
          const due = target === 'response' ? c.responseDue : c.resolutionDue;
          if (
            breached.has(`${c.id}/${target}`) ||
            (at ? at > due : now > due) ||
            (target === 'response' && c.resolvedAt && !c.respondedAt)
          )
            breachedCount++;
          else if (at) met++;
          else pending++;
        }
        return {
          met,
          breached: breachedCount,
          pending,
          rate: met + breachedCount ? met / (met + breachedCount) : null,
        };
      };
      const created = tickets.filter((t) => inRange(t.createdAt));
      return {
        start,
        end,
        snapshotAt: now,
        teamAttribution:
          'Current responsible team; transferred tickets move between historical team reports.',
        created: created.length,
        backlog: tickets.filter((t) =>
          ['New', 'Assigned', 'In Progress'].includes(t.status),
        ).length,
        awaitingClosure: tickets.filter((t) => t.status === 'Resolved').length,
        response: stats(
          eligible
            .filter((c) => inRange(c.createdAt) && c.respondedAt)
            .map((c) => (+c.respondedAt! - +c.createdAt) / 1000),
        ),
        awaitingResponse: started.filter((c) => !c.respondedAt && !c.resolvedAt)
          .length,
        noStaffResponse: started.filter((c) => !c.respondedAt && c.resolvedAt)
          .length,
        resolution: {
          initial: stats(
            eligible
              .filter(
                (c) => c.number === 1 && c.resolvedAt && inRange(c.resolvedAt),
              )
              .map((c) => (+c.resolvedAt! - +c.createdAt) / 1000),
          ),
          reopened: stats(
            eligible
              .filter(
                (c) => c.number > 1 && c.resolvedAt && inRange(c.resolvedAt),
              )
              .map((c) => (+c.resolvedAt! - +c.createdAt) / 1000),
          ),
        },
        compliance: {
          response: compliance('response'),
          resolution: compliance('resolution'),
        },
        reopeningRate: created.length
          ? created.filter((t) => t.cycleNumber > 1).length / created.length
          : null,
        outcomes: Object.fromEntries(
          [
            'Fixed',
            'Fulfilled',
            'Duplicate',
            'Cancelled',
            'No Action Required',
          ].map((code) => [
            code,
            cycles.filter(
              (c) =>
                c.resolutionCode === code &&
                c.resolvedAt &&
                inRange(c.resolvedAt),
            ).length,
          ]),
        ),
      };
    });
  }
  assertAdmin(actor: Actor) {
    if (!actor.user.admin)
      fail(403, 'forbidden', 'Administrator access required.');
  }
  async adminState(actor: Actor) {
    this.assertAdmin(actor);
    const em = this.orm.em.fork();
    return {
      teams: await em.find(Team, {}),
      categories: await em.find(Category, {}),
      users: (await em.find(User, {})).map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        active: u.active,
        admin: u.admin,
        identitySubject: u.identitySubject,
      })),
      memberships: await em.find(Membership, {}),
      policy: await em.findOne(PolicyVersion, { current: true }),
      audit: await em.find(
        ConfigEvent,
        {},
        { orderBy: { createdAt: 'desc' }, limit: 100 },
      ),
    };
  }
  async adminCommand(actor: Actor, body: unknown) {
    this.assertAdmin(actor);
    const command = z
      .discriminatedUnion('type', [
        z.object({ type: z.literal('category'), name: text(100) }).strict(),
        z.object({ type: z.literal('team'), name: text(100) }).strict(),
        z
          .object({
            type: z.literal('membership'),
            teamId: uuid,
            userId: uuid,
            role: z.enum(['agent', 'lead', 'remove']),
          })
          .strict(),
        z
          .object({
            type: z.literal('active'),
            entity: z.enum(['user', 'team', 'category']),
            id: uuid,
            active: z.boolean(),
          })
          .strict(),
        z.object({ type: z.literal('intake'), teamId: uuid }).strict(),
        z.object({ type: z.literal('policy'), policy: policySchema }).strict(),
        z
          .object({
            type: z.literal('user'),
            name: text(100),
            email: z.email(),
            password: z.string().min(12).max(200),
          })
          .strict(),
        z
          .object({
            type: z.literal('identity'),
            name: text(100),
            email: z.email(),
            subject: text(255),
          })
          .strict(),
        z
          .object({
            type: z.literal('admin'),
            userId: uuid,
            admin: z.boolean(),
          })
          .strict(),
      ])
      .parse(body);
    return this.orm.em.fork().transactional(async (em) => {
      await em.execute(
        "select pg_advisory_xact_lock(hashtextextended('configuration',0))",
      );
      const activeUserIds = (await em.find(User, { active: true })).map(
        (user) => user.id,
      );
      if (command.type === 'category')
        em.persist(em.create(Category, { name: command.name }));
      if (command.type === 'team')
        em.persist(em.create(Team, { name: command.name }));
      if (command.type === 'user') {
        if (process.env.DEMO_MODE !== 'true')
          fail(
            409,
            'identity_managed',
            'Users must be provisioned through the identity provider.',
          );
        em.persist(
          em.create(User, {
            name: command.name,
            email: command.email.toLowerCase(),
            passwordHash: hashPassword(command.password),
          }),
        );
      }
      if (command.type === 'identity')
        em.persist(
          em.create(User, {
            name: command.name,
            email: command.email.toLowerCase(),
            identitySubject: command.subject,
            passwordHash: hashPassword(randomBytes(32).toString('hex')),
          }),
        );
      if (command.type === 'membership') {
        if (command.userId === actor.user.id)
          fail(
            403,
            'self_role_change',
            'Another administrator must change your roles.',
          );
        const team = await em.findOne(
          Team,
          { id: command.teamId },
          { lockMode: LockMode.PESSIMISTIC_WRITE },
        );
        const user = await em.findOne(User, {
          id: command.userId,
          active: true,
        });
        if (!team || !user)
          fail(422, 'membership', 'Choose an active user and existing team.');
        const old = await em.findOne(Membership, {
          teamId: command.teamId,
          userId: command.userId,
        });
        if (
          old?.role === 'lead' &&
          command.role !== 'lead' &&
          (await em.count(Membership, {
            teamId: command.teamId,
            role: 'lead',
            userId: { $in: activeUserIds },
          })) <= 1
        )
          fail(409, 'last_lead', 'A team must retain an active lead.');
        if (command.role === 'remove') {
          if (
            await em.count(Ticket, {
              teamId: command.teamId,
              ownerId: command.userId,
            })
          )
            fail(409, 'owns_tickets', 'Reassign owned tickets first.');
          if (old) em.remove(old);
        } else if (old) old.role = command.role;
        else
          em.persist(
            em.create(Membership, {
              teamId: command.teamId,
              userId: command.userId,
              role: command.role,
            }),
          );
      }
      if (command.type === 'active') {
        if (command.entity === 'user') {
          if (command.id === actor.user.id)
            fail(
              403,
              'self_deactivation',
              'Another administrator must change your account.',
            );
          const user = await em.findOneOrFail(
            User,
            { id: command.id },
            { lockMode: LockMode.PESSIMISTIC_WRITE },
          );
          if (!command.active) {
            if (await em.count(Ticket, { ownerId: user.id }))
              fail(409, 'owns_tickets', 'Reassign owned tickets first.');
            const leads = await em.find(Membership, {
              userId: user.id,
              role: 'lead',
            });
            for (const m of leads)
              if (
                (await em.count(Membership, {
                  teamId: m.teamId,
                  role: 'lead',
                  userId: { $in: activeUserIds },
                })) <= 1
              )
                fail(409, 'last_lead', 'Replace the team lead first.');
            if (
              user.admin &&
              (await em.count(User, { admin: true, active: true })) <= 1
            )
              fail(409, 'last_admin', 'Keep an active administrator.');
          }
          user.active = command.active;
        } else if (command.entity === 'team') {
          const team = await em.findOneOrFail(
            Team,
            { id: command.id },
            { lockMode: LockMode.PESSIMISTIC_WRITE },
          );
          if (
            !command.active &&
            (team.intake || (await em.count(Ticket, { teamId: team.id })))
          )
            fail(
              409,
              'team_in_use',
              'Transfer tickets and choose another intake team first.',
            );
          team.active = command.active;
        } else {
          const category = await em.findOneOrFail(Category, { id: command.id });
          category.active = command.active;
        }
      }
      if (command.type === 'intake') {
        const team = await em.findOne(Team, {
          id: command.teamId,
          active: true,
        });
        if (
          !team ||
          !(await em.count(Membership, {
            teamId: command.teamId,
            role: 'lead',
            userId: { $in: activeUserIds },
          }))
        )
          fail(422, 'intake', 'Choose an active team with a lead.');
        await em.nativeUpdate(Team, { intake: true }, { intake: false });
        team.intake = true;
      }
      if (command.type === 'policy') {
        await em.nativeUpdate(
          PolicyVersion,
          { current: true },
          { current: false },
        );
        em.persist(em.create(PolicyVersion, { policy: command.policy }));
      }
      if (command.type === 'admin') {
        if (command.userId === actor.user.id)
          fail(
            403,
            'self_role_change',
            'Another administrator must change your roles.',
          );
        const user = await em.findOneOrFail(User, {
          id: command.userId,
          active: true,
        });
        if (
          !command.admin &&
          user.admin &&
          (await em.count(User, { admin: true, active: true })) <= 1
        )
          fail(409, 'last_admin', 'Keep an active administrator.');
        user.admin = command.admin;
      }
      const safe = { ...command } as Record<string, unknown>;
      delete safe.password;
      em.persist(
        em.create(ConfigEvent, {
          actorId: actor.user.id,
          kind: command.type,
          data: safe,
        }),
      );
      await em.flush();
      return { ok: true };
    });
  }
}
