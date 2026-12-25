export const TASK_STATUSES = ['backlog', 'todo', 'in_progress', 'review', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_TYPES = ['story', 'task', 'bug'] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const TASK_PRIORITIES = ['high', 'medium', 'low'] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export interface Task {
  id: string;
  projectId: string;
  number: number;
  /** Clave visible, p. ej. NIDO-12 */
  key: string;
  title: string;
  description: string;
  type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  /** Épica a la que pertenece (opcional) */
  epicId: string | null;
  /** Usuario responsable (opcional) */
  assigneeId: string | null;
  /** Orden dentro de su columna (menor = más arriba) */
  position: number;
  createdAt: Date;
  updatedAt: Date;
}

export const POSITION_STEP = 1000;
