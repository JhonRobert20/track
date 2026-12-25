import type { Block, Epic, Page, Project, Task, TaskPriority, TaskStatus, TaskType, User } from './types';

const TOKEN_KEY = 'track.token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string | null) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && path !== '/auth/login') {
    setToken(null);
    window.location.assign('/login');
    throw new Error('Sesión caducada');
  }
  if (!res.ok) {
    let message = res.statusText;
    try {
      message = (await res.json()).error ?? message;
    } catch {
      /* respuesta sin JSON */
    }
    throw new Error(message);
  }
  return res.status === 204 ? (undefined as T) : res.json();
}

export interface TaskInput {
  title?: string;
  description?: string;
  type?: TaskType;
  priority?: TaskPriority;
  status?: TaskStatus;
  epicId?: string | null;
  assigneeId?: string | null;
}

export interface PageInput {
  title?: string;
  projectId?: string | null;
  blocks?: Block[];
}

export const api = {
  login: (username: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', 'POST', { username, password }),
  me: () => request<User>('/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>('/auth/password', 'POST', { currentPassword, newPassword }),
  users: () => request<User[]>('/users'),

  epics: {
    list: (projectId: string) => request<Epic[]>(`/projects/${projectId}/epics`),
    create: (projectId: string, name: string) => request<Epic>(`/projects/${projectId}/epics`, 'POST', { name }),
  },

  projects: {
    list: () => request<Project[]>('/projects'),
    create: (name: string) => request<Project>('/projects', 'POST', { name }),
    update: (id: string, patch: { name?: string; color?: string }) =>
      request<Project>(`/projects/${id}`, 'PATCH', patch),
    remove: (id: string) => request<void>(`/projects/${id}`, 'DELETE'),
  },

  tasks: {
    list: (projectId: string) => request<Task[]>(`/projects/${projectId}/tasks`),
    create: (projectId: string, input: TaskInput & { title: string }) =>
      request<Task>(`/projects/${projectId}/tasks`, 'POST', input),
    update: (id: string, patch: TaskInput) => request<Task>(`/tasks/${id}`, 'PATCH', patch),
    move: (id: string, status: TaskStatus, position: number) =>
      request<Task>(`/tasks/${id}/move`, 'POST', { status, position }),
    remove: (id: string) => request<void>(`/tasks/${id}`, 'DELETE'),
  },

  pages: {
    list: (projectId?: string) => request<Page[]>(projectId ? `/pages?projectId=${projectId}` : '/pages'),
    get: (id: string) => request<Page>(`/pages/${id}`),
    create: (input: PageInput) => request<Page>('/pages', 'POST', input),
    update: (id: string, input: PageInput) => request<Page>(`/pages/${id}`, 'PATCH', input),
    remove: (id: string) => request<void>(`/pages/${id}`, 'DELETE'),
  },
};
