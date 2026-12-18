import { MikroORM } from '@mikro-orm/postgresql';
import { LockMode } from '@mikro-orm/core';
import { join } from 'node:path';
import { readFile, readdir, stat, unlink } from 'node:fs/promises';
import {
  Attachment,
  Job,
  Membership,
  Notification,
  Ticket,
  User,
} from './entities';
import { TicketsService } from './tickets.service';
import { scanBuffer, uploadDirectory } from './files.service';
export class Jobs {
  private tickets: TicketsService;
  constructor(private orm: MikroORM) {
    this.tickets = new TicketsService(orm);
  }
  async tick(now = new Date()) {
    const ids = (
      await this.orm.em.fork().find(Ticket, { status: { $ne: 'Closed' } })
    ).map((t) => t.id);
    for (const id of ids)
      await this.orm.em.fork().transactional(async (em) => {
        const t = await em.findOne(
          Ticket,
          { id },
          { lockMode: LockMode.PESSIMISTIC_WRITE },
        );
        if (!t || t.status === 'Closed') return;
        const c = await this.tickets.cycle(em, t);
        if (!c.resolvedAt) await this.tickets.recordBreaches(em, t, c, now);
        if (
          t.status === 'Resolved' &&
          t.resolvedAt &&
          +now >= +t.resolvedAt + c.policy.closeDays * 86400000
        ) {
          t.status = 'Closed';
          t.closedAt = now;
          t.updatedAt = now;
          t.version++;
          this.tickets.event(
            em,
            t,
            null,
            'close',
            `Automatically closed after ${c.policy.closeDays} elapsed days without reopening.`,
          );
        }
      });
    await this.orm.em
      .fork()
      .nativeDelete('LoginFlow', { expiresAt: { $lt: now } });
    await this.orm.em
      .fork()
      .nativeDelete('Session', { expiresAt: { $lt: now } });
    await this.orm.em.fork().nativeDelete('Idempotency', {
      createdAt: { $lt: new Date(+now - 86400000) },
    });
    const known = new Set(
      (await this.orm.em.fork().find(Attachment, {})).map((a) => a.objectKey),
    );
    for (const key of await readdir(uploadDirectory()).catch(() => [])) {
      if (!known.has(key)) {
        const path = join(uploadDirectory(), key);
        if (+now - +(await stat(path)).mtime > 86400000) await unlink(path);
      }
    }
  }
  async processOne(): Promise<boolean> {
    let failedId: string | undefined;
    try {
      return await this.orm.em.fork().transactional(async (em) => {
        const job = await em.findOne(
          Job,
          {
            completedAt: null,
            attempts: { $lt: 8 },
            availableAt: { $lte: new Date() },
          },
          {
            lockMode: LockMode.PESSIMISTIC_PARTIAL_WRITE,
            orderBy: { availableAt: 'asc' },
          },
        );
        if (!job) return false;
        failedId = job.id;
        if (job.kind === 'scan') {
          const file = await em.findOneOrFail(Attachment, {
            id: job.payload.attachmentId,
          });
          file.state = (await scanBuffer(
            await readFile(join(uploadDirectory(), file.objectKey)),
          ))
            ? 'clean'
            : 'rejected';
        } else {
          const ticket = await em.findOne(Ticket, { id: job.payload.ticketId });
          if (!ticket) {
            job.completedAt = new Date();
            return true;
          }
          const members = await em.find(Membership, {
            teamId: ticket.teamId,
            ...(job.kind === 'escalate' ? { role: 'lead' as const } : {}),
          });
          const recipients = new Set(members.map((m) => m.userId));
          if (job.kind === 'notify' && job.payload.visibility === 'public')
            recipients.add(ticket.requesterId);
          recipients.delete(job.payload.actorId ?? '');
          const users = await em.find(User, {
            id: { $in: [...recipients] },
            active: true,
          });
          for (const user of users) {
            const eventKey =
              job.kind === 'escalate'
                ? `breach/${job.payload.cycleId}/${job.payload.target}/${ticket.teamId}`
                : `event/${job.payload.eventId}`;
            await em.execute(
              'insert into notification (id, created_at, recipient_id, ticket_id, event_key, kind) values (gen_random_uuid(), now(), ?, ?, ?, ?) on conflict (recipient_id,event_key) do nothing',
              [
                user.id,
                ticket.id,
                eventKey,
                job.kind === 'escalate'
                  ? `${job.payload.target} target overdue`
                  : job.payload.kind,
              ],
            );
          }
        }
        job.completedAt = new Date();
        job.error = null;
        return true;
      });
    } catch (error) {
      if (!failedId) throw error;
      await this.orm.em
        .fork()
        .execute(
          "update job set attempts=attempts+1, available_at=now() + (least(3600,power(2,attempts+1)) * interval '30 seconds'), error=? where id=? and completed_at is null",
          [
            error instanceof Error ? error.message.slice(0, 500) : 'Job failed',
            failedId,
          ],
        );
      return true;
    }
  }
}
