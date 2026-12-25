import { z } from 'zod';
import { BLOCK_TYPES } from '../../domain/page.js';
import { TASK_PRIORITIES, TASK_STATUSES, TASK_TYPES } from '../../domain/task.js';

export const idParam = z.object({ id: z.string().uuid() });

export const loginBody = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const createProjectBody = z.object({
  name: z.string().min(1).max(100),
  key: z
    .string()
    .regex(/^[A-Za-z][A-Za-z0-9]{1,9}$/, 'La clave debe tener 2-10 letras o números')
    .optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const updateProjectBody = z.object({
  name: z.string().min(1).max(100).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const createTaskBody = z.object({
  title: z.string().min(1).max(300),
  description: z.string().max(20000).optional(),
  type: z.enum(TASK_TYPES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  epicId: z.string().uuid().nullable().optional(),
  assigneeId: z.string().uuid().nullable().optional(),
});

export const updateTaskBody = createTaskBody.partial();

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
export const createEpicBody = z.object({ name: z.string().min(1).max(80), color: color.optional() });
export const updateEpicBody = createEpicBody.partial();

export const changePasswordBody = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6, 'mínimo 6 caracteres').max(200),
});

export const moveTaskBody = z.object({
  status: z.enum(TASK_STATUSES),
  position: z.number().finite(),
});

const block = z.object({
  id: z.string().min(1).max(100),
  type: z.enum(BLOCK_TYPES),
  text: z.string().max(20000),
  checked: z.boolean().optional(),
});

export const pageBody = z.object({
  title: z.string().max(300).optional(),
  projectId: z.string().uuid().nullable().optional(),
  blocks: z.array(block).max(2000).optional(),
});

export const pageQuery = z.object({ projectId: z.string().uuid().optional() });
