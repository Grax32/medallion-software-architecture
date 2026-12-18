import 'reflect-metadata';
import { MikroORM, defineConfig } from '@mikro-orm/postgresql';
import { Migrator } from '@mikro-orm/migrations';
import { entities } from './entities';
import { join } from 'node:path';
export const databaseConfig = () =>
  defineConfig({
    clientUrl:
      process.env.DATABASE_URL ?? 'postgresql://desk:desk@localhost:5432/desk',
    entities,
    extensions: [Migrator],
    migrations: {
      path: join(__dirname, 'migrations'),
      glob: '!(*.d).{js,ts}',
      transactional: true,
      snapshot: false,
    },
    pool: { min: 0, max: 10 },
  });
export const connect = () => MikroORM.init(databaseConfig());
export const DATABASE = Symbol('DATABASE');
