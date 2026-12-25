import pg from 'pg';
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
import { migrate } from './migrations.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

const toUser = (r: Row): User => ({
  id: r.id,
  username: r.username,
  passwordHash: r.password_hash,
  isAdmin: r.is_admin,
  createdAt: r.created_at,
});

const toProject = (r: Row): Project => ({
  id: r.id,
  key: r.key,
  name: r.name,
  color: r.color,
  createdAt: r.created_at,
});

const toTask = (r: Row): Task => ({
  id: r.id,
  projectId: r.project_id,
  number: r.number,
  key: r.key,
  title: r.title,
  description: r.description,
  type: r.type,
  priority: r.priority,
  status: r.status,
  epicId: r.epic_id ?? null,
  assigneeId: r.assignee_id ?? null,
  position: Number(r.position),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

const toEpic = (r: Row): Epic => ({
  id: r.id,
  projectId: r.project_id,
  name: r.name,
  color: r.color,
  position: Number(r.position),
  createdAt: r.created_at,
});

const toPage = (r: Row): Page => ({
  id: r.id,
  projectId: r.project_id,
  title: r.title,
  blocks: r.blocks,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

class PgUserRepository implements UserRepository {
  constructor(private readonly db: pg.Pool) {}
  async list() {
    const { rows } = await this.db.query('SELECT * FROM users ORDER BY username');
    return rows.map(toUser);
  }
  async update(u: User) {
    await this.db.query('UPDATE users SET password_hash = $2, is_admin = $3 WHERE id = $1', [
      u.id,
      u.passwordHash,
      u.isAdmin,
    ]);
  }
  async findById(id: string) {
    const { rows } = await this.db.query('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] ? toUser(rows[0]) : null;
  }
  async findByUsername(username: string) {
    const { rows } = await this.db.query('SELECT * FROM users WHERE username = $1', [username]);
    return rows[0] ? toUser(rows[0]) : null;
  }
  async count() {
    const { rows } = await this.db.query('SELECT count(*)::int AS n FROM users');
    return rows[0].n as number;
  }
  async create(u: User) {
    await this.db.query(
      'INSERT INTO users (id, username, password_hash, is_admin, created_at) VALUES ($1, $2, $3, $4, $5)',
      [u.id, u.username, u.passwordHash, u.isAdmin, u.createdAt],
    );
  }
}

class PgProjectRepository implements ProjectRepository {
  constructor(private readonly db: pg.Pool) {}
  async list() {
    const { rows } = await this.db.query('SELECT * FROM projects ORDER BY created_at');
    return rows.map(toProject);
  }
  async findById(id: string) {
    const { rows } = await this.db.query('SELECT * FROM projects WHERE id = $1', [id]);
    return rows[0] ? toProject(rows[0]) : null;
  }
  async findByKey(key: string) {
    const { rows } = await this.db.query('SELECT * FROM projects WHERE key = $1', [key]);
    return rows[0] ? toProject(rows[0]) : null;
  }
  async create(p: Project) {
    await this.db.query('INSERT INTO projects (id, key, name, color, created_at) VALUES ($1, $2, $3, $4, $5)', [
      p.id,
      p.key,
      p.name,
      p.color,
      p.createdAt,
    ]);
  }
  async update(p: Project) {
    await this.db.query('UPDATE projects SET name = $2, color = $3 WHERE id = $1', [p.id, p.name, p.color]);
  }
  async delete(id: string) {
    await this.db.query('DELETE FROM projects WHERE id = $1', [id]);
  }
}

class PgTaskRepository implements TaskRepository {
  constructor(private readonly db: pg.Pool) {}
  async listByProject(projectId: string) {
    const { rows } = await this.db.query('SELECT * FROM tasks WHERE project_id = $1 ORDER BY status, position', [
      projectId,
    ]);
    return rows.map(toTask);
  }
  async findById(id: string) {
    const { rows } = await this.db.query('SELECT * FROM tasks WHERE id = $1', [id]);
    return rows[0] ? toTask(rows[0]) : null;
  }
  async nextNumber(projectId: string) {
    const { rows } = await this.db.query(
      'SELECT COALESCE(MAX(number), 0) + 1 AS n FROM tasks WHERE project_id = $1',
      [projectId],
    );
    return Number(rows[0].n);
  }
  async create(t: Task) {
    await this.db.query(
      `INSERT INTO tasks (id, project_id, number, key, title, description, type, priority, status, epic_id, assignee_id,
                          position, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        t.id, t.projectId, t.number, t.key, t.title, t.description, t.type, t.priority, t.status,
        t.epicId, t.assigneeId, t.position, t.createdAt, t.updatedAt,
      ],
    );
  }
  async update(t: Task) {
    await this.db.query(
      `UPDATE tasks SET title = $2, description = $3, type = $4, priority = $5, status = $6, epic_id = $7,
                        assignee_id = $8, position = $9, updated_at = $10
       WHERE id = $1`,
      [t.id, t.title, t.description, t.type, t.priority, t.status, t.epicId, t.assigneeId, t.position, t.updatedAt],
    );
  }
  async clearEpic(epicId: string) {
    await this.db.query('UPDATE tasks SET epic_id = NULL WHERE epic_id = $1', [epicId]);
  }
  async delete(id: string) {
    await this.db.query('DELETE FROM tasks WHERE id = $1', [id]);
  }
  async deleteByProject(projectId: string) {
    await this.db.query('DELETE FROM tasks WHERE project_id = $1', [projectId]);
  }
}

class PgEpicRepository implements EpicRepository {
  constructor(private readonly db: pg.Pool) {}
  async listByProject(projectId: string) {
    const { rows } = await this.db.query('SELECT * FROM epics WHERE project_id = $1 ORDER BY position', [projectId]);
    return rows.map(toEpic);
  }
  async findById(id: string) {
    const { rows } = await this.db.query('SELECT * FROM epics WHERE id = $1', [id]);
    return rows[0] ? toEpic(rows[0]) : null;
  }
  async create(e: Epic) {
    await this.db.query(
      'INSERT INTO epics (id, project_id, name, color, position, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
      [e.id, e.projectId, e.name, e.color, e.position, e.createdAt],
    );
  }
  async update(e: Epic) {
    await this.db.query('UPDATE epics SET name = $2, color = $3, position = $4 WHERE id = $1', [
      e.id,
      e.name,
      e.color,
      e.position,
    ]);
  }
  async delete(id: string) {
    await this.db.query('DELETE FROM epics WHERE id = $1', [id]);
  }
  async deleteByProject(projectId: string) {
    await this.db.query('DELETE FROM epics WHERE project_id = $1', [projectId]);
  }
}

class PgPageRepository implements PageRepository {
  constructor(private readonly db: pg.Pool) {}
  async list(projectId?: string) {
    const { rows } = projectId
      ? await this.db.query('SELECT * FROM pages WHERE project_id = $1 ORDER BY created_at', [projectId])
      : await this.db.query('SELECT * FROM pages ORDER BY created_at');
    return rows.map(toPage);
  }
  async findById(id: string) {
    const { rows } = await this.db.query('SELECT * FROM pages WHERE id = $1', [id]);
    return rows[0] ? toPage(rows[0]) : null;
  }
  async create(p: Page) {
    await this.db.query(
      'INSERT INTO pages (id, project_id, title, blocks, created_at, updated_at) VALUES ($1, $2, $3, $4::jsonb, $5, $6)',
      [p.id, p.projectId, p.title, JSON.stringify(p.blocks), p.createdAt, p.updatedAt],
    );
  }
  async update(p: Page) {
    await this.db.query(
      'UPDATE pages SET project_id = $2, title = $3, blocks = $4::jsonb, updated_at = $5 WHERE id = $1',
      [p.id, p.projectId, p.title, JSON.stringify(p.blocks), p.updatedAt],
    );
  }
  async delete(id: string) {
    await this.db.query('DELETE FROM pages WHERE id = $1', [id]);
  }
  async deleteByProject(projectId: string) {
    await this.db.query('DELETE FROM pages WHERE project_id = $1', [projectId]);
  }
}

async function connectWithRetry(pool: pg.Pool, attempts = 30): Promise<void> {
  for (let i = 1; ; i++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      if (i >= attempts) throw err;
      console.log(`Esperando a PostgreSQL (${i}/${attempts})…`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

export async function createPostgresRepositories(databaseUrl: string): Promise<Repositories> {
  const pool = new pg.Pool({ connectionString: databaseUrl });
  await connectWithRetry(pool);
  await migrate(pool);
  return {
    users: new PgUserRepository(pool),
    projects: new PgProjectRepository(pool),
    epics: new PgEpicRepository(pool),
    tasks: new PgTaskRepository(pool),
    pages: new PgPageRepository(pool),
    close: () => pool.end(),
  };
}
