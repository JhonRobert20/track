/**
 * Puertos (interfaces) que el dominio necesita del exterior.
 * Cualquier base de datos sirve mientras implemente estos contratos:
 * ver infrastructure/persistence/postgres y infrastructure/persistence/memory.
 */
import type { Epic } from './epic.js';
import type { Page } from './page.js';
import type { Project } from './project.js';
import type { Task } from './task.js';
import type { User } from './user.js';

export interface UserRepository {
  list(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByUsername(username: string): Promise<User | null>;
  count(): Promise<number>;
  create(user: User): Promise<void>;
  update(user: User): Promise<void>;
}

export interface EpicRepository {
  listByProject(projectId: string): Promise<Epic[]>;
  findById(id: string): Promise<Epic | null>;
  create(epic: Epic): Promise<void>;
  update(epic: Epic): Promise<void>;
  delete(id: string): Promise<void>;
  deleteByProject(projectId: string): Promise<void>;
}

export interface ProjectRepository {
  list(): Promise<Project[]>;
  findById(id: string): Promise<Project | null>;
  findByKey(key: string): Promise<Project | null>;
  create(project: Project): Promise<void>;
  update(project: Project): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface TaskRepository {
  listByProject(projectId: string): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  nextNumber(projectId: string): Promise<number>;
  create(task: Task): Promise<void>;
  update(task: Task): Promise<void>;
  delete(id: string): Promise<void>;
  deleteByProject(projectId: string): Promise<void>;
  /** Deja sin épica las tareas de esa épica (al borrarla). */
  clearEpic(epicId: string): Promise<void>;
}

export interface PageRepository {
  list(projectId?: string): Promise<Page[]>;
  findById(id: string): Promise<Page | null>;
  create(page: Page): Promise<void>;
  update(page: Page): Promise<void>;
  delete(id: string): Promise<void>;
  deleteByProject(projectId: string): Promise<void>;
}

export interface Repositories {
  users: UserRepository;
  projects: ProjectRepository;
  epics: EpicRepository;
  tasks: TaskRepository;
  pages: PageRepository;
  close(): Promise<void>;
}

export interface PasswordHasher {
  hash(plain: string): Promise<string>;
  verify(plain: string, hash: string): Promise<boolean>;
}

export interface TokenService {
  sign(payload: { sub: string }): string;
  verify(token: string): { sub: string } | null;
}
