/**
 * Sustituye el contenido del proyecto Nido (clave NIDO) por los datos reales de nido-data.ts
 * y crea los usuarios silvia y jhon si no existen.
 *
 *   docker compose exec -e SILVIA_PASSWORD=… -e JHON_PASSWORD=… api npx tsx src/tools/load-nido.ts
 *
 * Borra las tareas, épicas y páginas de Nido que hubiera. Haz una copia antes (scripts/backup.sh).
 */
import { buildServices } from '../composition.js';
import { loadNidoData } from '../infrastructure/nido-data.js';
import { createRepositories, type DbDriver } from '../infrastructure/persistence/index.js';
import { provisionalPassword } from '../infrastructure/seed.js';

const repos = await createRepositories(
  (process.env.DB_DRIVER ?? 'postgres') as DbDriver,
  process.env.DATABASE_URL ?? 'postgres://track:track@localhost:5433/track',
);
const services = buildServices(repos, process.env.JWT_SECRET ?? 'cambia-este-secreto-en-local');

try {
  const ids = {} as Record<'silvia' | 'jhon', string>;
  for (const name of ['silvia', 'jhon'] as const) {
    const existing = await repos.users.findByUsername(name);
    if (existing) {
      ids[name] = existing.id;
      continue;
    }
    const { password, generated } = provisionalPassword(`${name.toUpperCase()}_PASSWORD`);
    ids[name] = (await services.auth.createUser(name, password)).id;
    console.log(`Usuario ${name} creado${generated ? ` con contraseña provisional: ${password}` : ''}`);
  }

  let nido = await repos.projects.findByKey('NIDO');
  if (!nido) nido = await services.projects.create({ name: 'Nido', key: 'NIDO', color: '#C8694A' });
  else await services.projects.update(nido.id, { color: '#C8694A' });

  await repos.tasks.deleteByProject(nido.id);
  await repos.pages.deleteByProject(nido.id);
  await repos.epics.deleteByProject(nido.id);
  // Página de ejemplo global del primer arranque
  for (const page of await repos.pages.list()) {
    if (!page.projectId && page.title === 'Ideas sueltas') await repos.pages.delete(page.id);
  }

  const n = await loadNidoData(nido.id, services, ids);
  console.log(`Nido cargado: ${n.epics} épicas, ${n.tasks} tareas y ${n.pages} páginas.`);
} finally {
  await repos.close();
}
