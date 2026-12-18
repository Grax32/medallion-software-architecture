import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import type { MikroORM } from '@mikro-orm/postgresql';
import { Attachment, Job } from '../apps/api/src/entities';
import type { Jobs } from '../apps/api/src/jobs';
import { scanBuffer } from '../apps/api/src/files.service';
export async function verifyScanner(
  orm: MikroORM,
  jobs: Jobs,
  attachmentId: string,
  jobId: string,
  url: string,
  cookie: string,
) {
  const originalPort = process.env.CLAMAV_PORT;
  const originalHost = process.env.CLAMAV_HOST;
  const server = createServer((socket) => {
    let input = Buffer.alloc(0);
    socket.on('data', (chunk) => {
      input = Buffer.concat([input, chunk]);
      if (input.length < 10) return;
      assert.equal(input.subarray(0, 10).toString(), 'zINSTREAM\0');
      let offset = 10;
      const chunks: Buffer[] = [];
      while (input.length >= offset + 4) {
        const length = input.readUInt32BE(offset);
        offset += 4;
        if (!length) {
          const data = Buffer.concat(chunks);
          socket.end(
            data.includes(Buffer.from('scanner-test-reject'))
              ? 'stream: Test FOUND\0'
              : 'stream: OK\0',
          );
          return;
        }
        if (input.length < offset + length) return;
        chunks.push(input.subarray(offset, offset + length));
        offset += length;
      }
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string')
    throw new Error('No scanner test port');
  process.env.CLAMAV_HOST = '127.0.0.1';
  process.env.CLAMAV_PORT = String(address.port);
  try {
    assert.equal(await scanBuffer(Buffer.from('scanner-test-reject')), false);
    await orm.em
      .fork()
      .nativeUpdate(Job, { id: jobId }, { availableAt: new Date() });
    while (await jobs.processOne()) {}
    assert.equal(
      (await orm.em.fork().findOneOrFail(Attachment, { id: attachmentId }))
        .state,
      'clean',
    );
    const download = await fetch(
      `${url}/api/v1/attachments/${attachmentId}/download`,
      { headers: { Cookie: cookie } },
    );
    assert.equal(download.status, 200);
    assert.equal(await download.text(), 'Private network diagnostics');
    assert.match(
      download.headers.get('content-disposition') ?? '',
      /^attachment;/,
    );
    assert.equal(download.headers.get('cache-control'), 'private, no-store');
  } finally {
    if (originalPort) process.env.CLAMAV_PORT = originalPort;
    else delete process.env.CLAMAV_PORT;
    if (originalHost) process.env.CLAMAV_HOST = originalHost;
    else delete process.env.CLAMAV_HOST;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}
