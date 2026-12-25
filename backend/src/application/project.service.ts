import { randomUUID } from 'node:crypto';
import { conflict, invalid, notFound } from '../domain/errors.js';
import type { EpicRepository, PageRepository, ProjectRepository, TaskRepository } from '../domain/ports.js';
import { deriveProjectKey, type Project } from '../domain/project.js';

const COLORS = ['#F2A97E', '#9AC7A8', '#8FB3E8', '#C9A6E0', '#E8C07D', '#E89BA7'];

export interface CreateProjectInput {
  name: string;
  key?: string;
  color?: string;
}

export class ProjectService {
  constructor(
    private readonly projects: ProjectRepository,
    private readonly tasks: TaskRepository,
    private readonly pages: PageRepository,
    private readonly epics: EpicRepository,
  ) {}

  list() {
    return this.projects.list();
  }

  async get(id: string): Promise<Project> {
    const project = await this.projects.findById(id);
    if (!project) throw notFound('Proyecto');
    return project;
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const name = input.name.trim();
    if (!name) throw invalid('El nombre es obligatorio');

    let key = input.key?.toUpperCase();
    if (key) {
      if (await this.projects.findByKey(key)) throw conflict(`Ya existe un proyecto con la clave ${key}`);
    } else {
      const base = deriveProjectKey(name);
      key = base;
      for (let i = 2; await this.projects.findByKey(key); i++) key = `${base}${i}`;
    }

    const existing = await this.projects.list();
    const project: Project = {
      id: randomUUID(),
      key,
      name,
      color: input.color ?? COLORS[existing.length % COLORS.length],
      createdAt: new Date(),
    };
    await this.projects.create(project);
    return project;
  }

  async update(id: string, patch: { name?: string; color?: string }): Promise<Project> {
    const project = await this.get(id);
    const name = patch.name?.trim();
    if (patch.name !== undefined && !name) throw invalid('El nombre es obligatorio');
    const next = { ...project, name: name ?? project.name, color: patch.color ?? project.color };
    await this.projects.update(next);
    return next;
  }

  async delete(id: string): Promise<void> {
    await this.get(id);
    await this.tasks.deleteByProject(id);
    await this.pages.deleteByProject(id);
    await this.epics.deleteByProject(id);
    await this.projects.delete(id);
  }
}
