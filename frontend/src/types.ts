export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
export type TaskType = 'story' | 'task' | 'bug';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  projectId: string;
  number: number;
  key: string;
  title: string;
  description: string;
  type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  epicId: string | null;
  assigneeId: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  key: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Epic {
  id: string;
  projectId: string;
  name: string;
  color: string;
  position: number;
}

export type BlockType = 'h1' | 'h2' | 'p' | 'bullet' | 'todo';

export interface Block {
  id: string;
  type: BlockType;
  text: string;
  checked?: boolean;
}

export interface Page {
  id: string;
  projectId: string | null;
  title: string;
  blocks: Block[];
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  username: string;
  isAdmin: boolean;
}

/** "silvia" → "Silvia" */
export const displayName = (u: Pick<User, 'username'>) => u.username.charAt(0).toUpperCase() + u.username.slice(1);

const AVATAR_COLORS = ['#C8694A', '#7E9A7A', '#6C8AA8', '#9C6B8E', '#C9963E', '#4F9A94'];
export const avatarColor = (u: Pick<User, 'username'>) =>
  AVATAR_COLORS[[...u.username].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length];

export const BOARD_COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'Por hacer',
  in_progress: 'En curso',
  review: 'Revisión',
  done: 'Hecho',
};

export const TYPE_LABEL: Record<TaskType, string> = { story: 'Historia', task: 'Tarea', bug: 'Bug' };

export const PRIORITY_LABEL: Record<TaskPriority, string> = { high: 'Alta', medium: 'Media', low: 'Baja' };
