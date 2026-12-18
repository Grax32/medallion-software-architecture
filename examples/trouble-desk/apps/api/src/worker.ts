import { connect } from './database';
import { Jobs } from './jobs';
async function main() {
  const orm = await connect();
  const jobs = new Jobs(orm);
  let stop = false;
  let lastTick = 0;
  process.once('SIGTERM', () => {
    stop = true;
  });
  process.once('SIGINT', () => {
    stop = true;
  });
  while (!stop) {
    try {
      if (Date.now() - lastTick >= 60000) {
        await jobs.tick();
        lastTick = Date.now();
      }
      let processed = 0;
      while (!stop && processed < 100 && (await jobs.processOne())) processed++;
    } catch (error) {
      console.error(
        'Worker pass failed:',
        error instanceof Error ? error.message : 'unknown error',
      );
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  await orm.close();
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
