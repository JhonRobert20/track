import { randomUUID } from 'node:crypto';
import { EPIC_COLORS, type Epic } from '../domain/epic.js';
import { invalid, notFound } from '../domain/errors.js';
import type { EpicRepository, ProjectRepository, TaskRepository } from '../domain/ports.js';

export interface EpicInput {
  name?: string;
  color?: string;
}

export class EpicService {
  constructor(
    private readonly epics: EpicRepository,
    private readonly projects: ProjectRepository,
    private readonly tasks: TaskRepository,
  ) {}

  async list(projectId: string): Promise<Epic[]> {
    await this.requireProject(projectId);
    return this.epics.listByProject(projectId);
  }

  async create(projectId: string, input: EpicInput & { name: string }): Promise<Epic> {
    await this.requireProject(projectId);
    const name = input.name.trim();
    if (!name) throw invalid('El nombre de la épica es obligatorio');
    const existing = await this.epics.listByProject(projectId);
    const epic: Epic = {
      id: randomUUID(),
      projectId,
      name,
      color: input.color ?? EPIC_COLORS[existing.length % EPIC_COLORS.length],
      position: existing.length ? Math.max(...existing.map((e) => e.position)) + 1 : 1,
      createdAt: new Date(),
    };
    await this.epics.create(epic);
    return epic;
  }

  async update(id: string, patch: EpicInput): Promise<Epic> {
    const epic = await this.require(id);
    const name = patch.name?.trim();
    if (patch.name !== undefined && !name) throw invalid('El nombre de la épica es obligatorio');
    const next = { ...epic, name: name ?? epic.name, color: patch.color ?? epic.color };
    await this.epics.update(next);
    return next;
  }

  /** Borra la épica; sus tareas se quedan sin épica. */
  async delete(id: string): Promise<void> {
    await this.require(id);
    await this.tasks.clearEpic(id);
    await this.epics.delete(id);
  }

  private async require(id: string): Promise<Epic> {
    const epic = await this.epics.findById(id);
    if (!epic) throw notFound('Épica');
    return epic;
  }

  private async requireProject(id: string) {
    if (!(await this.projects.findById(id))) throw notFound('Proyecto');
  }
}
