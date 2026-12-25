import { AuthService } from './application/auth.service.js';
import { EpicService } from './application/epic.service.js';
import { PageService } from './application/page.service.js';
import { ProjectService } from './application/project.service.js';
import { TaskService } from './application/task.service.js';
import type { Repositories } from './domain/ports.js';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher.js';
import { JwtTokenService } from './infrastructure/security/jwt-token-service.js';

/** Conecta los casos de uso con los adaptadores. Lo usan la API y los scripts. */
export function buildServices(repos: Repositories, jwtSecret: string) {
  return {
    auth: new AuthService(repos.users, new BcryptPasswordHasher(), new JwtTokenService(jwtSecret)),
    projects: new ProjectService(repos.projects, repos.tasks, repos.pages, repos.epics),
    epics: new EpicService(repos.epics, repos.projects, repos.tasks),
    tasks: new TaskService(repos.tasks, repos.projects, repos.epics, repos.users),
    pages: new PageService(repos.pages, repos.projects),
  };
}
