import { Inject, Injectable } from '@nestjs/common';
import { MikroORM } from '@mikro-orm/postgresql';
import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile, unlink } from 'node:fs/promises';
import { join, resolve, basename } from 'node:path';
import { Socket } from 'node:net';
import { z } from 'zod';
import { DATABASE } from './database';
import type { Actor } from './auth';
import { Attachment, Job } from './entities';
import { TicketsService } from './tickets.service';
import { checkVersion, fail } from './domain';
import { uuid } from './schemas';
export const uploadDirectory = () =>
  resolve(process.env.UPLOAD_DIR ?? '.data/uploads');
export function contentType(data: Buffer): string {
  if (
    data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return 'image/png';
  if (data[0] === 255 && data[1] === 216 && data[2] === 255)
    return 'image/jpeg';
  if (data.subarray(0, 5).toString() === '%PDF-') return 'application/pdf';
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(data);
    if (!data.includes(0)) return 'text/plain';
  } catch {}
  return fail(
    422,
    'file_type',
    'Only PDF, PNG, JPEG, and UTF-8 text files are accepted.',
  );
}
export async function scanBuffer(data: Buffer): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const socket = new Socket();
    let reply = '';
    socket.setTimeout(15000, () =>
      socket.destroy(new Error('Scanner timeout')),
    );
    socket.on('error', reject);
    socket.on('data', (chunk) => {
      reply += chunk.toString();
    });
    socket.on('end', () => {
      if (reply.includes('FOUND')) resolve(false);
      else if (reply.includes('OK')) resolve(true);
      else reject(new Error('Scanner unavailable'));
    });
    socket.connect(
      Number(process.env.CLAMAV_PORT ?? 3310),
      process.env.CLAMAV_HOST ?? 'localhost',
      () => {
        socket.write('zINSTREAM\0');
        for (let offset = 0; offset < data.length; offset += 65536) {
          const chunk = data.subarray(offset, offset + 65536);
          const length = Buffer.alloc(4);
          length.writeUInt32BE(chunk.length);
          socket.write(length);
          socket.write(chunk);
        }
        socket.write(Buffer.alloc(4));
      },
    );
  });
}
@Injectable()
export class FilesService {
  constructor(
    @Inject(DATABASE) private orm: MikroORM,
    @Inject(TicketsService) private tickets: TicketsService,
  ) {}
  async upload(
    actor: Actor,
    id: string,
    version: string | undefined,
    key: string | undefined,
    visibility: unknown,
    file?: Express.Multer.File,
  ) {
    if (!file || !file.size)
      fail(422, 'file_required', 'Choose a nonempty file.');
    const mode = z.enum(['public', 'internal']).parse(visibility ?? 'public');
    const type = contentType(file.buffer);
    if (file.mimetype !== type)
      fail(
        422,
        'file_type',
        'The declared file type does not match its contents.',
      );
    const objectKey = randomUUID();
    await mkdir(uploadDirectory(), { recursive: true });
    const path = join(uploadDirectory(), objectKey);
    let written = false;
    try {
      return await this.orm.em.fork().transactional((em) =>
        this.tickets.idempotent(
          em,
          actor,
          `${id}/upload`,
          key,
          {
            filename: file.originalname,
            mode,
            hash: createHash('sha256').update(file.buffer).digest('hex'),
          },
          async () => {
            const ticket = await this.tickets.load(em, actor, id, true);
            checkVersion(ticket.version, version);
            if (ticket.status === 'Closed')
              fail(409, 'closed', 'Reopen the ticket first.');
            if (
              mode === 'internal' &&
              !this.tickets.staff(actor, ticket.teamId)
            )
              fail(
                403,
                'forbidden',
                'Only the support team can upload internal attachments.',
              );
            if ((await em.count(Attachment, { ticketId: ticket.id })) >= 10)
              fail(422, 'file_limit', 'A ticket supports at most ten files.');
            await writeFile(path, file.buffer, { flag: 'wx', mode: 0o600 });
            written = true;
            const attachment = em.create(Attachment, {
              ticketId: ticket.id,
              uploaderId: actor.user.id,
              filename:
                basename(file.originalname)
                  .replace(/[\r\n\x00-\x1f]/g, '')
                  .slice(0, 200) || 'attachment',
              objectKey,
              contentType: type,
              size: file.size,
              visibility: mode,
            });
            em.persist(attachment);
            em.persist(
              em.create(Job, {
                kind: 'scan',
                payload: { attachmentId: attachment.id },
              }),
            );
            ticket.version++;
            ticket.updatedAt = new Date();
            this.tickets.event(
              em,
              ticket,
              actor,
              'attachment',
              'Attachment submitted for scanning.',
              mode,
            );
            await em.flush();
            return {
              ticketId: ticket.id,
              id: attachment.id,
              version: ticket.version,
            };
          },
        ),
      );
    } catch (error) {
      if (written) await unlink(path).catch(() => {});
      throw error;
    }
  }
  async list(actor: Actor, id: string) {
    const em = this.orm.em.fork();
    const ticket = await this.tickets.load(em, actor, id);
    return (
      await em.find(Attachment, {
        ticketId: id,
        ...(!this.tickets.staff(actor, ticket.teamId)
          ? { visibility: 'public' as const }
          : {}),
      })
    ).map((a) => ({
      id: a.id,
      filename: a.filename,
      size: a.size,
      visibility: a.visibility,
      state: a.state,
    }));
  }
  async download(actor: Actor, id: string) {
    const em = this.orm.em.fork();
    const a = await em.findOne(Attachment, { id: uuid.parse(id) });
    if (!a) fail(404, 'not_found', 'Attachment not found.');
    const t = await this.tickets.load(em, actor, a.ticketId);
    if (a.visibility === 'internal' && !this.tickets.staff(actor, t.teamId))
      fail(404, 'not_found', 'Attachment not found.');
    if (a.state !== 'clean')
      fail(409, 'file_unavailable', 'The attachment has not passed scanning.');
    return {
      data: await readFile(join(uploadDirectory(), a.objectKey)),
      filename: a.filename,
      type: a.contentType,
    };
  }
}
