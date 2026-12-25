import { randomUUID } from 'node:crypto';
import { notFound } from '../domain/errors.js';
import type { Block, Page } from '../domain/page.js';
import type { PageRepository, ProjectRepository } from '../domain/ports.js';

export interface PageInput {
  title?: string;
  projectId?: string | null;
  blocks?: Block[];
}

export class PageService {
  constructor(
    private readonly pages: PageRepository,
    private readonly projects: ProjectRepository,
  ) {}

  list(projectId?: string) {
    return this.pages.list(projectId);
  }

  async get(id: string): Promise<Page> {
    const page = await this.pages.findById(id);
    if (!page) throw notFound('Página');
    return page;
  }

  async create(input: PageInput): Promise<Page> {
    const projectId = input.projectId ?? null;
    if (projectId) await this.requireProject(projectId);
    const now = new Date();
    const page: Page = {
      id: randomUUID(),
      projectId,
      title: input.title?.trim() || 'Sin título',
      blocks: input.blocks ?? [{ id: randomUUID(), type: 'p', text: '' }],
      createdAt: now,
      updatedAt: now,
    };
    await this.pages.create(page);
    return page;
  }

  async update(id: string, input: PageInput): Promise<Page> {
    const page = await this.get(id);
    if (input.projectId) await this.requireProject(input.projectId);
    const next: Page = {
      ...page,
      title: input.title !== undefined ? input.title : page.title,
      projectId: input.projectId !== undefined ? input.projectId : page.projectId,
      blocks: input.blocks ?? page.blocks,
      updatedAt: new Date(),
    };
    await this.pages.update(next);
    return next;
  }

  async delete(id: string): Promise<void> {
    await this.get(id);
    await this.pages.delete(id);
  }

  private async requireProject(id: string) {
    if (!(await this.projects.findById(id))) throw notFound('Proyecto');
  }
}
