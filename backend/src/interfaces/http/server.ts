import cors from '@fastify/cors';
import Fastify from 'fastify';
import { ZodError } from 'zod';
import type { AuthService } from '../../application/auth.service.js';
import type { EpicService } from '../../application/epic.service.js';
import type { PageService } from '../../application/page.service.js';
import type { ProjectService } from '../../application/project.service.js';
import type { TaskService } from '../../application/task.service.js';
import { DomainError, unauthorized } from '../../domain/errors.js';
import type { PublicUser } from '../../domain/user.js';
import {
  changePasswordBody,
  createEpicBody,
  updateEpicBody,
  createProjectBody,
  createTaskBody,
  idParam,
  loginBody,
  moveTaskBody,
  pageBody,
  pageQuery,
  updateProjectBody,
  updateTaskBody,
} from './schemas.js';

declare module 'fastify' {
  interface FastifyRequest {
    user: PublicUser | null;
  }
}

export interface HttpDeps {
  auth: AuthService;
  projects: ProjectService;
  epics: EpicService;
  tasks: TaskService;
  pages: PageService;
}

const STATUS_BY_CODE = { NOT_FOUND: 404, VALIDATION: 400, UNAUTHORIZED: 401, CONFLICT: 409 } as const;
const PUBLIC_ROUTES = ['/api/auth/login', '/api/health'];

export function buildServer({ auth, projects, epics, tasks, pages }: HttpDeps) {
  const app = Fastify({ logger: { level: process.env.LOG_LEVEL ?? 'info' } });

  app.register(cors, { origin: true });
  app.decorateRequest('user', null);

  app.setErrorHandler((error, _req, reply) => {
    const err: unknown = error;
    if (err instanceof DomainError) {
      return reply.status(STATUS_BY_CODE[err.code]).send({ error: err.message });
    }
    if (err instanceof ZodError) {
      const first = err.issues[0];
      return reply.status(400).send({ error: `Datos no válidos: ${first?.path.join('.')} ${first?.message}` });
    }
    const status = (err as { statusCode?: number }).statusCode;
    if (status && status < 500) return reply.status(status).send({ error: (err as Error).message });
    app.log.error(err);
    return reply.status(500).send({ error: 'Error interno' });
  });

  // Autenticación con JWT para todo /api salvo login y health.
  app.addHook('onRequest', async (req) => {
    const path = req.url.split('?')[0];
    if (!path.startsWith('/api/') || PUBLIC_ROUTES.includes(path)) return;
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw unauthorized();
    req.user = await auth.verify(header.slice(7));
  });

  app.get('/api/health', async () => ({ ok: true }));

  // --- Auth ---
  app.post('/api/auth/login', async (req) => {
    const { username, password } = loginBody.parse(req.body);
    return auth.login(username, password);
  });
  app.get('/api/auth/me', async (req) => req.user);
  app.post('/api/auth/password', async (req, reply) => {
    const { currentPassword, newPassword } = changePasswordBody.parse(req.body);
    await auth.changePassword(req.user!.id, currentPassword, newPassword);
    return reply.code(204).send();
  });

  // --- Usuarios (para asignar responsables) ---
  app.get('/api/users', async () => auth.listUsers());

  // --- Épicas ---
  app.get('/api/projects/:id/epics', async (req) => epics.list(idParam.parse(req.params).id));
  app.post('/api/projects/:id/epics', async (req, reply) => {
    const epic = await epics.create(idParam.parse(req.params).id, createEpicBody.parse(req.body));
    return reply.code(201).send(epic);
  });
  app.patch('/api/epics/:id', async (req) => epics.update(idParam.parse(req.params).id, updateEpicBody.parse(req.body)));
  app.delete('/api/epics/:id', async (req, reply) => {
    await epics.delete(idParam.parse(req.params).id);
    return reply.code(204).send();
  });

  // --- Proyectos ---
  app.get('/api/projects', async () => projects.list());
  app.post('/api/projects', async (req, reply) => {
    const project = await projects.create(createProjectBody.parse(req.body));
    return reply.code(201).send(project);
  });
  app.get('/api/projects/:id', async (req) => projects.get(idParam.parse(req.params).id));
  app.patch('/api/projects/:id', async (req) =>
    projects.update(idParam.parse(req.params).id, updateProjectBody.parse(req.body)),
  );
  app.delete('/api/projects/:id', async (req, reply) => {
    await projects.delete(idParam.parse(req.params).id);
    return reply.code(204).send();
  });

  // --- Tareas ---
  app.get('/api/projects/:id/tasks', async (req) => tasks.list(idParam.parse(req.params).id));
  app.post('/api/projects/:id/tasks', async (req, reply) => {
    const task = await tasks.create(idParam.parse(req.params).id, createTaskBody.parse(req.body));
    return reply.code(201).send(task);
  });
  app.patch('/api/tasks/:id', async (req) => tasks.update(idParam.parse(req.params).id, updateTaskBody.parse(req.body)));
  app.post('/api/tasks/:id/move', async (req) => {
    const { status, position } = moveTaskBody.parse(req.body);
    return tasks.move(idParam.parse(req.params).id, status, position);
  });
  app.delete('/api/tasks/:id', async (req, reply) => {
    await tasks.delete(idParam.parse(req.params).id);
    return reply.code(204).send();
  });

  // --- Páginas ---
  app.get('/api/pages', async (req) => pages.list(pageQuery.parse(req.query).projectId));
  app.post('/api/pages', async (req, reply) => {
    const page = await pages.create(pageBody.parse(req.body ?? {}));
    return reply.code(201).send(page);
  });
  app.get('/api/pages/:id', async (req) => pages.get(idParam.parse(req.params).id));
  app.patch('/api/pages/:id', async (req) => pages.update(idParam.parse(req.params).id, pageBody.parse(req.body)));
  app.delete('/api/pages/:id', async (req, reply) => {
    await pages.delete(idParam.parse(req.params).id);
    return reply.code(204).send();
  });

  return app;
}
