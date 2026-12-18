import { MikroORM } from '@mikro-orm/postgresql';
import { defaultPolicy } from '@desk/contracts';
import { Category, Membership, PolicyVersion, Team, User } from './entities';
import { hashPassword } from './auth';
export async function seed(orm: MikroORM) {
  if (process.env.DEMO_MODE !== 'true' || process.env.NODE_ENV === 'production')
    throw new Error(
      'Demo seeding requires DEMO_MODE=true and a non-production environment.',
    );
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 12)
    throw new Error('Set DEMO_PASSWORD with at least 12 characters.');
  return orm.em.fork().transactional(async (em) => {
    await em.execute(
      "select pg_advisory_xact_lock(hashtextextended('configuration',0))",
    );
    if (await em.count(User, {})) return;
    const team = em.create(Team, { name: 'Service desk', intake: true });
    em.persist(team);
    for (const [kind, name] of [
      ['requester', 'Alex Morgan'],
      ['agent', 'Sam Rivera'],
      ['lead', 'Jordan Lee'],
      ['admin', 'Taylor Chen'],
    ] as const) {
      const user = em.create(User, {
        email: `${kind}@demo.local`,
        name,
        passwordHash: hashPassword(password),
        admin: kind === 'admin',
      });
      em.persist(user);
      if (kind === 'agent' || kind === 'lead')
        em.persist(
          em.create(Membership, {
            teamId: team.id,
            userId: user.id,
            role: kind,
          }),
        );
    }
    for (const name of [
      'Hardware',
      'Software',
      'Access & accounts',
      'Network',
      'Service request',
      'Other',
    ])
      em.persist(em.create(Category, { name }));
    em.persist(
      em.create(PolicyVersion, { policy: structuredClone(defaultPolicy) }),
    );
  });
}
