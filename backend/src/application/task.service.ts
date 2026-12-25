import { randomUUID } from 'node:crypto';
import { invalid, notFound } from '../domain/errors.js';
import type { EpicRepository, ProjectRepository, TaskRepository, UserRepository } from '../domain/ports.js';
import {
  POSITION_STEP,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type TaskType,
} from '../domain/task.js';
import { defined } from './util.js';

export interface CreateTaskInput {
  title: string;
  description?: string;
  type?: TaskType;
  priority?: TaskPriority;
  status?: TaskStatus;
  epicId?: string | null;
  assigneeId?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export class TaskService {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly projects: ProjectRepository,
    private readonly epics: EpicRepository,
    private readonly users: UserRepository,
  ) {}

  async list(projectId: string): Promise<Task[]> {
    await this.requireProject(projectId);
    return this.tasks.listByProject(projectId);
  }

  async create(projectId: string, input: CreateTaskInput): Promise<Task> {
    const project = await this.requireProject(projectId);
    const title = input.title.trim();
    if (!title) throw invalid('El título es obligatorio');
    await this.checkRefs(projectId, input);

    const status = input.status ?? 'backlog';
    const number = await this.tasks.nextNumber(projectId);
    const now = new Date();
    const task: Task = {
      id: randomUUID(),
      projectId,
      number,
      key: `${project.key}-${number}`,
      title,
      description: input.description ?? '',
      type: input.type ?? 'task',
      priority: input.priority ?? 'medium',
      status,
      epicId: input.epicId ?? null,
      assigneeId: input.assigneeId ?? null,
      position: await this.endPosition(projectId, status),
      createdAt: now,
      updatedAt: now,
    };
    await this.tasks.create(task);
    return task;
  }

  async update(id: string, patch: UpdateTaskInput): Promise<Task> {
    const task = await this.require(id);
    if (patch.title !== undefined && !patch.title.trim()) throw invalid('El título es obligatorio');
    await this.checkRefs(task.projectId, patch);

    const next: Task = { ...task, ...defined(patch), updatedAt: new Date() };
    if (patch.title !== undefined) next.title = patch.title.trim();
    // Al cambiar de estado desde el formulario, la tarea va al final de su nueva columna.
    if (patch.status && patch.status !== task.status) {
      next.position = await this.endPosition(task.projectId, patch.status);
    }
    await this.tasks.update(next);
    return next;
  }

  /** Arrastrar y soltar: el cliente indica la columna y la posición calculada entre sus vecinas. */
  async move(id: string, status: TaskStatus, position: number): Promise<Task> {
    const task = await this.require(id);
    const next: Task = { ...task, status, position, updatedAt: new Date() };
    await this.tasks.update(next);
    return next;
  }

  async delete(id: string): Promise<void> {
    await this.require(id);
    await this.tasks.delete(id);
  }

  private async require(id: string): Promise<Task> {
    const task = await this.tasks.findById(id);
    if (!task) throw notFound('Tarea');
    return task;
  }

  private async requireProject(id: string) {
    const project = await this.projects.findById(id);
    if (!project) throw notFound('Proyecto');
    return project;
  }

  /** La épica tiene que ser del mismo proyecto y el responsable tiene que existir. */
  private async checkRefs(projectId: string, input: { epicId?: string | null; assigneeId?: string | null }) {
    if (input.epicId) {
      const epic = await this.epics.findById(input.epicId);
      if (!epic || epic.projectId !== projectId) throw invalid('La épica no es de este proyecto');
    }
    if (input.assigneeId && !(await this.users.findById(input.assigneeId))) {
      throw invalid('El responsable no existe');
    }
  }

  private async endPosition(projectId: string, status: TaskStatus): Promise<number> {
    const siblings = (await this.tasks.listByProject(projectId)).filter((t) => t.status === status);
    return siblings.length ? Math.max(...siblings.map((t) => t.position)) + POSITION_STEP : POSITION_STEP;
  }
}
