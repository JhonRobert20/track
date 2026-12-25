import { randomBytes } from 'node:crypto';
import type { AuthService } from '../application/auth.service.js';
import type { EpicService } from '../application/epic.service.js';
import type { PageService } from '../application/page.service.js';
import type { ProjectService } from '../application/project.service.js';
import type { TaskService } from '../application/task.service.js';
import type { UserRepository } from '../domain/ports.js';
import { loadNidoData } from './nido-data.js';

interface SeedDeps {
  users: UserRepository;
  auth: AuthService;
  projects: ProjectService;
  epics: EpicService;
  tasks: TaskService;
  pages: PageService;
}

/** Contraseña provisional: la de la variable de entorno o una aleatoria que se muestra una vez en el log. */
export function provisionalPassword(envVar: string): { password: string; generated: boolean } {
  const fromEnv = process.env[envVar];
  if (fromEnv) return { password: fromEnv, generated: false };
  return { password: randomBytes(9).toString('base64url'), generated: true };
}

/** Solo se ejecuta con la base de datos vacía (primer arranque). */
export async function seed({ users, auth, projects, epics, tasks, pages }: SeedDeps): Promise<void> {
  if ((await users.count()) > 0) return;
  console.log('Base de datos vacía: creando datos iniciales…');

  await auth.createUser('admin', 'admin', true);
  const ids = {} as Record<'silvia' | 'jhon', string>;
  for (const name of ['silvia', 'jhon'] as const) {
    const { password, generated } = provisionalPassword(`${name.toUpperCase()}_PASSWORD`);
    ids[name] = (await auth.createUser(name, password)).id;
    if (generated) console.log(`Contraseña provisional de ${name}: ${password} (cámbiala al entrar)`);
  }

  const nido = await projects.create({ name: 'Nido', key: 'NIDO', color: '#C8694A' });
  const n = await loadNidoData(nido.id, { epics, tasks, pages }, ids);
  console.log(`Datos iniciales creados: admin, silvia, jhon y proyecto Nido (${n.epics} épicas, ${n.tasks} tareas).`);
}
