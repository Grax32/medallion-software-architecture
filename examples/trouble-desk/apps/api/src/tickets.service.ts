import { Inject, Injectable } from '@nestjs/common';
import { EntityManager, MikroORM } from '@mikro-orm/postgresql';
import { LockMode, type FilterQuery } from '@mikro-orm/core';
import { createHash } from 'node:crypto';
import { z } from 'zod';
import { DATABASE } from './database';
import { type Actor } from './auth';
import {
  Attachment,
  Category,
  Idempotency,
  Job,
  Membership,
  PolicyVersion,
  TargetBreach,
  Team,
  Ticket,
  TicketEvent,
  User,
  WorkCycle,
} from './entities';
import { checkVersion, deadlines, fail, nextStatus, overdue } from './domain';
import * as schemas from './schemas';
import { priorities } from '@desk/contracts';
import type { TicketView } from '@desk/contracts';

@Injectable()
export class TicketsService {
  constructor(@Inject(DATABASE) readonly orm: MikroORM) {}
  staff(actor: Actor, teamId: string) {
    return actor.memberships.find((m) => m.teamId === teamId);
  }
  lead(actor: Actor, teamId: string) {
    return this.staff(actor, teamId)?.role === 'lead';
  }
  scope(actor: Actor): FilterQuery<Ticket> {
    return {
      $or: [
        { requesterId: actor.user.id },
        { teamId: { $in: actor.memberships.map((m) => m.teamId) } },
      ],
    };
  }
  async load(em: EntityManager, actor: Actor, id: string, lock = false) {
    const ticket = await em.findOne(
      Ticket,
      { $and: [{ id: schemas.uuid.parse(id) }, this.scope(actor)] },
      lock ? { lockMode: LockMode.PESSIMISTIC_WRITE } : {},
    );
    if (!ticket) fail(404, 'not_found', 'Ticket not found.');
    return ticket;
  }
  async cycle(em: EntityManager, ticket: Ticket) {
    return em.findOneOrFail(WorkCycle, {
      ticketId: ticket.id,
      number: ticket.cycleNumber,
    });
  }
  event(
    em: EntityManager,
    ticket: Ticket,
    actor: Actor | null,
    kind: string,
    body: string,
    visibility: 'public' | 'internal' = 'public',
    data: Record<string, unknown> = {},
  ) {
    const event = em.create(TicketEvent, {
      ticketId: ticket.id,
      actorId: actor?.user.id ?? null,
      author: actor?.user.name ?? 'System',
      kind,
      body,
      visibility,
      data,
    });
    em.persist(event);
    em.persist(
      em.create(Job, {
        kind: 'notify',
        payload: {
          ticketId: ticket.id,
          eventId: event.id,
          kind,
          visibility,
          actorId: actor?.user.id ?? '',
        },
      }),
    );
    return event;
  }
  async view(
    em: EntityManager,
    actor: Actor,
    ticket: Ticket,
  ): Promise<TicketView> {
    const cycle = await this.cycle(em, ticket);
    const actions: string[] = [];
    const staff = this.staff(actor, ticket.teamId);
    const lead = this.lead(actor, ticket.teamId);
    const owner = ticket.ownerId === actor.user.id && !!staff;
    const requester = ticket.requesterId === actor.user.id;
    if (ticket.status !== 'Closed') {
      actions.push('comment');
      if (staff) actions.push('internal');
      if (lead) actions.push('assign', 'edit');
    }
    if (ticket.status === 'New' && staff) actions.push('claim');
    if (ticket.status === 'Assigned' && (owner || lead)) actions.push('start');
    if (ticket.status === 'In Progress' && (owner || lead))
      actions.push('resolve');
    if (ticket.status === 'Resolved' && (requester || owner || lead))
      actions.push('close', 'reopen');
    if (
      ticket.status === 'Closed' &&
      (requester || owner || lead) &&
      ticket.closedAt &&
      Date.now() <= +ticket.closedAt + cycle.policy.reopenDays * 86400000
    )
      actions.push('reopen');
    return {
      id: ticket.id,
      reference: ticket.reference,
      subject: ticket.subject,
      description: ticket.description,
      categoryId: ticket.categoryId,
      priority: ticket.priority,
      status: ticket.status,
      teamId: ticket.teamId,
      ownerId: ticket.ownerId,
      requesterId: ticket.requesterId,
      version: ticket.version,
      createdAt: ticket.createdAt.toISOString(),
      updatedAt: ticket.updatedAt.toISOString(),
      actions,
      cycle: {
        number: cycle.number,
        responseDue: cycle.responseDue.toISOString(),
        resolutionDue: cycle.resolutionDue.toISOString(),
        respondedAt: cycle.respondedAt?.toISOString() ?? null,
        resolvedAt: cycle.resolvedAt?.toISOString() ?? null,
        summary: cycle.summary,
      },
    };
  }
  async idempotent(
    em: EntityManager,
    actor: Actor,
    route: string,
    key: string | undefined,
    body: unknown,
    work: () => Promise<Record<string, unknown>>,
  ) {
    await em.execute(
      "select pg_advisory_xact_lock_shared(hashtextextended('configuration',0))",
    );
    const currentUser = await em.findOne(User, {
      id: actor.user.id,
      active: true,
    });
    if (!currentUser)
      fail(401, 'unauthenticated', 'Your account is unavailable.');
    actor.user = currentUser;
    actor.memberships = await em.find(Membership, { userId: currentUser.id });
    if (!key || key.length > 200)
      fail(
        400,
        'idempotency_required',
        'Supply an Idempotency-Key of at most 200 characters.',
      );
    const hash = createHash('sha256')
      .update(JSON.stringify(body))
      .digest('hex');
    await em.execute('select pg_advisory_xact_lock(hashtextextended(?, 0))', [
      `${actor.user.id}:${route}:${key}`,
    ]);
    const previous = await em.findOne(Idempotency, {
      actorId: actor.user.id,
      route,
      key,
    });
    if (previous) {
      if (previous.hash !== hash)
        fail(
          409,
          'idempotency_conflict',
          'This retry key was already used with different content.',
        );
      if (typeof previous.result.ticketId === 'string')
        await this.load(em, actor, previous.result.ticketId);
      return previous.result;
    }
    const result = await work();
    em.persist(
      em.create(Idempotency, {
        actorId: actor.user.id,
        route,
        key,
        hash,
        result,
      }),
    );
    return result;
  }
  async list(actor: Actor, query: Record<string, string>) {
    const em = this.orm.em.fork();
    const clauses: FilterQuery<Ticket>[] = [this.scope(actor)];
    for (const field of ['status', 'priority'] as const)
      if (query[field])
        clauses.push({
          [field]: z
            .enum(
              field === 'status'
                ? ['New', 'Assigned', 'In Progress', 'Resolved', 'Closed']
                : ['Critical', 'High', 'Normal', 'Low'],
            )
            .parse(query[field]),
        });
    for (const field of ['teamId', 'ownerId', 'categoryId'] as const)
      if (query[field])
        clauses.push({ [field]: schemas.uuid.parse(query[field]) });
    if (query.mine === 'true') clauses.push({ requesterId: actor.user.id });
    if (query.active === 'true')
      clauses.push({ status: { $in: ['New', 'Assigned', 'In Progress'] } });
    if (query.ageHours)
      clauses.push({
        createdAt: {
          $lte: new Date(
            Date.now() -
              z.coerce.number().min(0).max(876000).parse(query.ageHours) *
                3600000,
          ),
        },
      });
    if (query.q)
      clauses.push({
        $or: [
          {
            subject: {
              $ilike: `%${query.q.slice(0, 200).replace(/[\\%_]/g, '\\$&')}%`,
            },
          },
          {
            reference: {
              $ilike: `%${query.q.slice(0, 200).replace(/[\\%_]/g, '\\$&')}%`,
            },
          },
        ],
      });
    if (query.cursor) {
      const cursor = z
        .object({
          rank: z.number().int().min(0).max(3),
          createdAt: z.iso.datetime(),
          id: schemas.uuid,
        })
        .parse(JSON.parse(Buffer.from(query.cursor, 'base64url').toString()));
      clauses.push({
        $or: [
          { priorityRank: { $gt: cursor.rank } },
          {
            priorityRank: cursor.rank,
            createdAt: { $gt: new Date(cursor.createdAt) },
          },
          {
            priorityRank: cursor.rank,
            createdAt: new Date(cursor.createdAt),
            id: { $gt: cursor.id },
          },
        ],
      });
    }
    const limit = z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .parse(query.limit ?? 25);
    const rows = await em.find(
      Ticket,
      { $and: clauses },
      {
        orderBy: { priorityRank: 'asc', createdAt: 'asc', id: 'asc' },
        limit: limit + 1,
      },
    );
    const hasMore = rows.length > limit;
    const page = rows.slice(0, limit);
    const last = page.at(-1);
    return {
      items: await Promise.all(page.map((t) => this.view(em, actor, t))),
      nextCursor:
        hasMore && last
          ? Buffer.from(
              JSON.stringify({
                rank: last.priorityRank,
                createdAt: last.createdAt.toISOString(),
                id: last.id,
              }),
            ).toString('base64url')
          : null,
    };
  }
  async get(actor: Actor, id: string) {
    const em = this.orm.em.fork();
    return this.view(em, actor, await this.load(em, actor, id));
  }
  async create(actor: Actor, body: unknown, key?: string) {
    const data = schemas.createTicket.parse(body);
    return this.orm.em.fork().transactional((em) =>
      this.idempotent(em, actor, 'create', key, data, async () => {
        if (
          !(await em.findOne(Category, { id: data.categoryId, active: true }))
        )
          fail(422, 'category', 'Choose an active category.');
        const team = await em.findOne(Team, { intake: true, active: true });
        if (!team)
          fail(503, 'intake_unavailable', 'No intake team is configured.');
        const policy = await em.findOneOrFail(PolicyVersion, { current: true });
        const [row] = await em.execute<{ value: string }[]>(
          "select nextval('ticket_reference_seq') as value",
        );
        const ticket = em.create(Ticket, {
          ...data,
          priorityRank: priorities.indexOf(data.priority),
          requesterId: actor.user.id,
          teamId: team.id,
          reference: `TKT-${row.value.toString().padStart(6, '0')}`,
        });
        em.persist(ticket);
        em.persist(
          em.create(WorkCycle, {
            ticketId: ticket.id,
            policy: policy.policy,
            priority: ticket.priority,
            ...deadlines(ticket.createdAt, ticket.priority, policy.policy),
          }),
        );
        this.event(em, ticket, actor, 'created', 'Ticket submitted.');
        await em.flush();
        return { ticketId: ticket.id, ...(await this.view(em, actor, ticket)) };
      }),
    );
  }
  async mutate(
    actor: Actor,
    id: string,
    version: string | undefined,
    route: string,
    key: string | undefined,
    body: unknown,
    work: (em: EntityManager, ticket: Ticket) => Promise<void>,
  ) {
    return this.orm.em.fork().transactional((em) =>
      this.idempotent(em, actor, `${id}/${route}`, key, body, async () => {
        const ticket = await this.load(em, actor, id, true);
        checkVersion(ticket.version, version);
        await work(em, ticket);
        ticket.version++;
        ticket.updatedAt = new Date();
        await em.flush();
        return { ticketId: ticket.id, ...(await this.view(em, actor, ticket)) };
      }),
    );
  }
  async assign(
    actor: Actor,
    id: string,
    version: string | undefined,
    key: string | undefined,
    body: unknown,
  ) {
    const data = schemas.assignTicket.parse(body);
    return this.mutate(
      actor,
      id,
      version,
      'assignment',
      key,
      data,
      async (em, t) => {
        if (t.status === 'Closed')
          fail(409, 'closed', 'Reopen the ticket first.');
        const lead = this.lead(actor, t.teamId);
        if (
          !lead &&
          !(
            t.status === 'New' &&
            !t.ownerId &&
            data.ownerId === actor.user.id &&
            data.teamId === t.teamId &&
            this.staff(actor, t.teamId)
          )
        )
          fail(403, 'forbidden', 'A team lead must assign this ticket.');
        if (!(await em.findOne(Team, { id: data.teamId, active: true })))
          fail(422, 'team', 'Choose an active team.');
        if (!data.ownerId && t.status !== 'New')
          fail(422, 'owner_required', 'Choose an owner.');
        if (
          data.ownerId &&
          (!(await em.findOne(Membership, {
            teamId: data.teamId,
            userId: data.ownerId,
          })) ||
            !(await em.findOne(User, { id: data.ownerId, active: true })))
        )
          fail(
            422,
            'owner',
            'Choose an active member of the destination team.',
          );
        const before = { teamId: t.teamId, ownerId: t.ownerId };
        t.teamId = data.teamId;
        t.ownerId = data.ownerId;
        if (t.status === 'New' && t.ownerId) t.status = 'Assigned';
        this.event(
          em,
          t,
          actor,
          'assigned',
          'Ticket ownership updated.',
          'public',
        );
        this.event(em, t, actor, 'assignment_audit', data.reason, 'internal', {
          before,
          after: data,
        });
      },
    );
  }
  async recordBreaches(
    em: EntityManager,
    t: Ticket,
    cycle: WorkCycle,
    now: Date,
  ) {
    for (const target of ['response', 'resolution'] as const) {
      const deadline =
        target === 'response' ? cycle.responseDue : cycle.resolutionDue;
      const at = target === 'response' ? cycle.respondedAt : cycle.resolvedAt;
      if (
        overdue(deadline, at, now) ||
        (target === 'response' && cycle.resolvedAt && !cycle.respondedAt)
      ) {
        const existing = await em.findOne(TargetBreach, {
          cycleId: cycle.id,
          target,
        });
        if (!existing)
          em.persist(
            em.create(TargetBreach, { cycleId: cycle.id, target, deadline }),
          );
        const dedupeKey = `escalate/${cycle.id}/${target}/${t.teamId}`;
        if (!(await em.findOne(Job, { dedupeKey })))
          em.persist(
            em.create(Job, {
              dedupeKey,
              kind: 'escalate',
              payload: {
                ticketId: t.id,
                cycleId: cycle.id,
                target,
                teamId: t.teamId,
              },
            }),
          );
      }
    }
    await em.flush();
  }
  async transition(
    actor: Actor,
    id: string,
    version: string | undefined,
    key: string | undefined,
    body: unknown,
  ) {
    const data = schemas.transitionTicket.parse(body);
    return this.mutate(
      actor,
      id,
      version,
      'transition',
      key,
      data,
      async (em, t) => {
        const owner =
          t.ownerId === actor.user.id && !!this.staff(actor, t.teamId);
        const lead = this.lead(actor, t.teamId);
        const requester = t.requesterId === actor.user.id;
        if (!(
          owner ||
          lead ||
          (['close', 'reopen'].includes(data.action) && requester)
        ))
          fail(403, 'forbidden', 'You cannot perform this action.');
        const cycle = await this.cycle(em, t);
        const now = new Date();
        const next = nextStatus(
          t.status,
          data.action,
          t.closedAt,
          cycle.policy,
          now,
        );
        if (['close', 'reopen'].includes(data.action) && !data.reason)
          fail(422, 'reason_required', 'Provide a reason.');
        if (data.action === 'resolve') {
          if (!data.summary || !data.resolutionCode)
            fail(
              422,
              'resolution_required',
              'Provide a resolution summary and code.',
            );
          if (data.resolutionCode === 'Duplicate') {
            if (!data.duplicateId || data.duplicateId === t.id)
              fail(
                422,
                'duplicate_required',
                'Select a different accessible ticket.',
              );
            await this.load(em, actor, data.duplicateId);
            cycle.duplicateId = data.duplicateId;
          }
          cycle.summary = data.summary;
          cycle.resolutionCode = data.resolutionCode;
          cycle.resolvedAt = now;
          t.resolvedAt = now;
          if (actor.user.id !== t.requesterId && !cycle.respondedAt)
            cycle.respondedAt = now;
          await this.recordBreaches(em, t, cycle, now);
        }
        if (data.action === 'close') t.closedAt = now;
        if (data.action === 'reopen') {
          const policy = await em.findOneOrFail(PolicyVersion, {
            current: true,
          });
          t.cycleNumber++;
          t.resolvedAt = null;
          t.closedAt = null;
          em.persist(
            em.create(WorkCycle, {
              ticketId: t.id,
              number: t.cycleNumber,
              policy: policy.policy,
              priority: t.priority,
              createdAt: now,
              ...deadlines(now, t.priority, policy.policy),
            }),
          );
        }
        t.status = next;
        this.event(
          em,
          t,
          actor,
          data.action,
          data.summary ?? data.reason ?? 'Work started.',
        );
        this.event(
          em,
          t,
          actor,
          'transition_audit',
          `Status changed to ${next}.`,
          'internal',
          {
            action: data.action,
            resolutionCode: data.resolutionCode,
            duplicateId: data.duplicateId,
          },
        );
      },
    );
  }
  async comment(
    actor: Actor,
    id: string,
    version: string | undefined,
    key: string | undefined,
    body: unknown,
  ) {
    const data = schemas.commentTicket.parse(body);
    return this.mutate(
      actor,
      id,
      version,
      'comments',
      key,
      data,
      async (em, t) => {
        if (t.status === 'Closed')
          fail(409, 'closed', 'Reopen the ticket before commenting.');
        if (data.visibility === 'internal' && !this.staff(actor, t.teamId))
          fail(
            403,
            'forbidden',
            'Internal notes are restricted to the support team.',
          );
        this.event(em, t, actor, 'comment', data.body, data.visibility);
        if (
          data.visibility === 'public' &&
          this.staff(actor, t.teamId) &&
          actor.user.id !== t.requesterId
        ) {
          const c = await this.cycle(em, t);
          if (!c.respondedAt && !c.resolvedAt) {
            c.respondedAt = new Date();
            await this.recordBreaches(em, t, c, new Date());
          }
        }
      },
    );
  }
  async update(
    actor: Actor,
    id: string,
    version: string | undefined,
    key: string | undefined,
    body: unknown,
  ) {
    const data = schemas.updateTicket.parse(body);
    return this.mutate(
      actor,
      id,
      version,
      'metadata',
      key,
      data,
      async (em, t) => {
        if (!this.lead(actor, t.teamId))
          fail(
            403,
            'forbidden',
            'A team lead must update category or priority.',
          );
        if (t.status === 'Closed')
          fail(409, 'closed', 'Reopen the ticket first.');
        const before = { categoryId: t.categoryId, priority: t.priority };
        if (data.categoryId) {
          if (
            !(await em.findOne(Category, { id: data.categoryId, active: true }))
          )
            fail(422, 'category', 'Choose an active category.');
          t.categoryId = data.categoryId;
        }
        if (data.priority) {
          const c = await this.cycle(em, t);
          if (!c.resolvedAt) {
            await this.recordBreaches(em, t, c, new Date());
            c.priority = data.priority;
            Object.assign(c, deadlines(c.createdAt, data.priority, c.policy));
            await this.recordBreaches(em, t, c, new Date());
          }
          t.priority = data.priority;
          t.priorityRank = priorities.indexOf(data.priority);
        }
        this.event(
          em,
          t,
          actor,
          'updated',
          'Ticket category or priority updated.',
        );
        this.event(em, t, actor, 'metadata_audit', data.reason, 'internal', {
          before,
          after: data,
        });
      },
    );
  }
  async timeline(actor: Actor, id: string, query: Record<string, string>) {
    const em = this.orm.em.fork();
    const t = await this.load(em, actor, id);
    const where: FilterQuery<TicketEvent> = { ticketId: t.id };
    if (!this.staff(actor, t.teamId)) where.visibility = 'public';
    if (query.cursor) {
      const c = z
        .object({ at: z.iso.datetime(), id: schemas.uuid })
        .parse(JSON.parse(Buffer.from(query.cursor, 'base64url').toString()));
      where.$or = [
        { createdAt: { $gt: new Date(c.at) } },
        { createdAt: new Date(c.at), id: { $gt: c.id } },
      ];
    }
    const rows = await em.find(TicketEvent, where, {
      orderBy: { createdAt: 'asc', id: 'asc' },
      limit: 51,
    });
    const page = rows.slice(0, 50);
    const last = page.at(-1);
    return {
      items: page.map((e) => ({
        id: e.id,
        kind: e.kind,
        body: e.body,
        author: e.author,
        visibility: e.visibility,
        createdAt: e.createdAt.toISOString(),
      })),
      nextCursor:
        rows.length > 50 && last
          ? Buffer.from(
              JSON.stringify({ at: last.createdAt.toISOString(), id: last.id }),
            ).toString('base64url')
          : null,
    };
  }
}
