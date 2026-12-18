import type { MikroORM } from '@mikro-orm/postgresql';
import { randomBytes } from 'node:crypto';
import { defaultPolicy } from '@desk/contracts';
import { User, ConfigEvent, PolicyVersion, Category } from './entities';
import { hashPassword } from './auth';
import { text } from './schemas';
import { z } from 'zod';
export async function bootstrapIdentity(orm: MikroORM) {
  const subject = text(255).parse(process.env.BOOTSTRAP_SUBJECT);
  const email = z.email().parse(process.env.BOOTSTRAP_EMAIL);
  const name = text(100).parse(process.env.BOOTSTRAP_NAME);
  await orm.em.fork().transactional(async (em) => {
    await em.execute(
      "select pg_advisory_xact_lock(hashtextextended('configuration',0))",
    );
    if (await em.count(User, {}))
      throw new Error(
        'Bootstrap is restricted to an empty user table. Use the administrator interface for subsequent accounts.',
      );
    const user = em.create(User, {
      identitySubject: subject,
      email: email.toLowerCase(),
      name,
      admin: true,
      passwordHash: hashPassword(randomBytes(32).toString('hex')),
    });
    em.persist(user);
    em.persist(
      em.create(PolicyVersion, { policy: structuredClone(defaultPolicy) }),
    );
    em.persist(em.create(Category, { name: 'Other' }));
    em.persist(
      em.create(ConfigEvent, {
        actorId: user.id,
        kind: 'bootstrap',
        data: { subject },
      }),
    );
  });
}
