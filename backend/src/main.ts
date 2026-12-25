/**
 * Raíz de composición: aquí (y en composition.ts) se conectan los adaptadores con los casos de uso.
 *
 *   interfaces/http  →  application (casos de uso)  →  domain (entidades + puertos)
 *                                                          ↑
 *                         infrastructure (Postgres, memoria, bcrypt, JWT) implementa los puertos
 */
import { buildServices } from './composition.js';
import { createRepositories, type DbDriver } from './infrastructure/persistence/index.js';
import { seed } from './infrastructure/seed.js';
import { buildServer } from './interfaces/http/server.js';

const config = {
  port: Number(process.env.PORT ?? 3000),
  driver: (process.env.DB_DRIVER ?? 'postgres') as DbDriver,
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://track:track@localhost:5433/track',
  jwtSecret: process.env.JWT_SECRET ?? 'cambia-este-secreto-en-local',
};

const repos = await createRepositories(config.driver, config.databaseUrl);
const services = buildServices(repos, config.jwtSecret);

await seed({ users: repos.users, ...services });

const app = buildServer(services);
await app.listen({ host: '0.0.0.0', port: config.port });
app.log.info(`API lista (base de datos: ${config.driver})`);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, async () => {
    await app.close();
    await repos.close();
    process.exit(0);
  });
}
