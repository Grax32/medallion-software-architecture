import { connect } from './database';
import { bootstrapIdentity } from './provision';
import { seed } from './seed';
async function main() {
  const orm = await connect();
  try {
    const command = process.argv[2];
    if (command === 'migrate') await orm.migrator.up();
    else if (command === 'seed') await seed(orm);
    else if (command === 'bootstrap') await bootstrapIdentity(orm);
    else throw new Error('Use migrate, seed, or bootstrap.');
  } finally {
    await orm.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
