import { mkdtemp, readFile, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname, relative } from 'node:path';
import { createServer } from 'node:net';
// npm may skip optional package lifecycle scripts. Restore only the bundled relative
// library symlinks needed by the local PostgreSQL test binary.
export async function localPostgres() {
  const { default: EmbeddedPostgres } = await import('embedded-postgres');
  const root = join(
    process.cwd(),
    'node_modules',
    `@embedded-postgres/${process.platform}-${process.arch}`,
  );
  const pairs = JSON.parse(
    await readFile(join(root, 'native/pg-symlinks.json'), 'utf8'),
  ) as { source: string; target: string }[];
  for (const pair of pairs) {
    const target = join(root, pair.target);
    const source = join(root, pair.source);
    await symlink(relative(dirname(target), source), target).catch((e) => {
      if (e.code !== 'EEXIST') throw e;
    });
  }
  const server = createServer();
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No port');
  const port = address.port;
  await new Promise<void>((r) => server.close(() => r()));
  const databaseDir = await mkdtemp(join(tmpdir(), 'signal-postgres-'));
  const pg = new EmbeddedPostgres({
    databaseDir,
    user: 'desk',
    password: 'test-password',
    port,
    persistent: false,
    initdbFlags: ['--locale=C', '--lc-messages=C', '--encoding=UTF8'],
    postgresFlags: ['-h', '127.0.0.1'],
    onLog: (message) => {
      if (process.env.PG_DEBUG) console.log(message);
    },
    onError: console.error,
  });
  await pg.initialise();
  await pg.start();
  await pg.createDatabase('desk');
  process.env.DATABASE_URL = `postgresql://desk:test-password@127.0.0.1:${port}/desk`;
  return pg;
}
