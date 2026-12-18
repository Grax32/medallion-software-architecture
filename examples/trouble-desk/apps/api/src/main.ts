import 'reflect-metadata';
import { connect } from './database';
import { createApp } from './app';
async function main() {
  const orm = await connect();
  const app = await createApp(orm);
  await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
  const stop = async () => {
    await app.close();
    await orm.close();
  };
  process.once('SIGTERM', () => void stop());
  process.once('SIGINT', () => void stop());
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
