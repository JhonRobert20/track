/**
 * Adaptador en memoria: implementa los mismos puertos que Postgres.
 * Sirve para pruebas y como ejemplo de que la base de datos es intercambiable.
 */
import type { Epic } from '../../../domain/epic.js';
import type { Page } from '../../../domain/page.js';
import type {
  EpicRepository,
  PageRepository,
  ProjectRepository,
  Repositories,
  TaskRepository,
  UserRepository,
} from '../../../domain/ports.js';
import type { Project } from '../../../domain/project.js';
import type { Task } from '../../../domain/task.js';
import type { User } from '../../../domain/user.js';

const copy = <T>(v: T): T => structuredClone(v);
const byDate = (a: { createdAt: Date }, b: { createdAt: Date }) => a.createdAt.getTime() - b.createdAt.getTime();

class MemoryUserRepository implements UserRepository {
  private items = new Map<string, User>();
  async list() {
    return [...this.items.values()].sort((a, b) => a.username.localeCompare(b.username)).map(copy);
  }
  async update(u: User) {
    this.items.set(u.id, copy(u));
  }
  async findById(id: string) {
    const u = this.items.get(id);
    return u ? copy(u) : null;
  }
  async findByUsername(username: string) {
    const u = [...this.items.values()].find((x) => x.username === username);
    return u ? copy(u) : null;
  }
  async count() {
    return this.items.size;
  }
  async create(u: User) {
    this.items.set(u.id, copy(u));
  }
}

class MemoryProjectRepository implements ProjectRepository {
  private items = new Map<string, Project>();
  async list() {
    return [...this.items.values()].sort(byDate).map(copy);
  }
  async findById(id: string) {
    const p = this.items.get(id);
    return p ? copy(p) : null;
  }
  async findByKey(key: string) {
    const p = [...this.items.values()].find((x) => x.key === key);
    return p ? copy(p) : null;
  }
  async create(p: Project) {
    this.items.set(p.id, copy(p));
  }
  async update(p: Project) {
    this.items.set(p.id, copy(p));
  }
  async delete(id: string) {
    this.items.delete(id);
  }
}

class MemoryTaskRepository implements TaskRepository {
  private items = new Map<string, Task>();
  async listByProject(projectId: string) {
    return [...this.items.values()]
      .filter((t) => t.projectId === projectId)
      .sort((a, b) => a.status.localeCompare(b.status) || a.position - b.position)
      .map(copy);
  }
  async findById(id: string) {
    const t = this.items.get(id);
    return t ? copy(t) : null;
  }
  async nextNumber(projectId: string) {
    const numbers = [...this.items.values()].filter((t) => t.projectId === projectId).map((t) => t.number);
    return (numbers.length ? Math.max(...numbers) : 0) + 1;
  }
  async create(t: Task) {
    this.items.set(t.id, copy(t));
  }
  async update(t: Task) {
    this.items.set(t.id, copy(t));
  }
  async delete(id: string) {
    this.items.delete(id);
  }
  async deleteByProject(projectId: string) {
    for (const t of this.items.values()) if (t.projectId === projectId) this.items.delete(t.id);
  }
  async clearEpic(epicId: string) {
    for (const t of this.items.values()) if (t.epicId === epicId) t.epicId = null;
  }
}

class MemoryEpicRepository implements EpicRepository {
  private items = new Map<string, Epic>();
  async listByProject(projectId: string) {
    return [...this.items.values()]
      .filter((e) => e.projectId === projectId)
      .sort((a, b) => a.position - b.position)
      .map(copy);
  }
  async findById(id: string) {
    const e = this.items.get(id);
    return e ? copy(e) : null;
  }
  async create(e: Epic) {
    this.items.set(e.id, copy(e));
  }
  async update(e: Epic) {
    this.items.set(e.id, copy(e));
  }
  async delete(id: string) {
    this.items.delete(id);
  }
  async deleteByProject(projectId: string) {
    for (const e of this.items.values()) if (e.projectId === projectId) this.items.delete(e.id);
  }
}

class MemoryPageRepository implements PageRepository {
  private items = new Map<string, Page>();
  async list(projectId?: string) {
    return [...this.items.values()]
      .filter((p) => !projectId || p.projectId === projectId)
      .sort(byDate)
      .map(copy);
  }
  async findById(id: string) {
    const p = this.items.get(id);
    return p ? copy(p) : null;
  }
  async create(p: Page) {
    this.items.set(p.id, copy(p));
  }
  async update(p: Page) {
    this.items.set(p.id, copy(p));
  }
  async delete(id: string) {
    this.items.delete(id);
  }
  async deleteByProject(projectId: string) {
    for (const p of this.items.values()) if (p.projectId === projectId) this.items.delete(p.id);
  }
}

export function createMemoryRepositories(): Repositories {
  return {
    users: new MemoryUserRepository(),
    projects: new MemoryProjectRepository(),
    epics: new MemoryEpicRepository(),
    tasks: new MemoryTaskRepository(),
    pages: new MemoryPageRepository(),
    close: async () => {},
  };
}
