import type pg from 'pg';

/** Migraciones versionadas. Añade nuevas al final; nunca edites una ya aplicada. */
const MIGRATIONS: { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE users (
        id uuid PRIMARY KEY,
        username text NOT NULL UNIQUE,
        password_hash text NOT NULL,
        is_admin boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE projects (
        id uuid PRIMARY KEY,
        key text NOT NULL UNIQUE,
        name text NOT NULL,
        color text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE TABLE tasks (
        id uuid PRIMARY KEY,
        project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        number integer NOT NULL,
        key text NOT NULL,
        title text NOT NULL,
        description text NOT NULL DEFAULT '',
        type text NOT NULL,
        priority text NOT NULL,
        status text NOT NULL,
        position double precision NOT NULL,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL,
        UNIQUE (project_id, number)
      );
      CREATE INDEX tasks_project_status_idx ON tasks (project_id, status, position);

      CREATE TABLE pages (
        id uuid PRIMARY KEY,
        project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
        title text NOT NULL,
        blocks jsonb NOT NULL DEFAULT '[]'::jsonb,
        created_at timestamptz NOT NULL,
        updated_at timestamptz NOT NULL
      );
      CREATE INDEX pages_project_idx ON pages (project_id);
    `,
  },
  {
    version: 2,
    sql: `
      CREATE TABLE epics (
        id uuid PRIMARY KEY,
        project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        name text NOT NULL,
        color text NOT NULL,
        position double precision NOT NULL,
        created_at timestamptz NOT NULL
      );
      CREATE INDEX epics_project_idx ON epics (project_id, position);

      ALTER TABLE tasks
        ADD COLUMN epic_id uuid REFERENCES epics(id) ON DELETE SET NULL,
        ADD COLUMN assignee_id uuid REFERENCES users(id) ON DELETE SET NULL;
    `,
  },
];

export async function migrate(pool: pg.Pool): Promise<void> {
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version integer PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const { rows } = await pool.query<{ version: number }>('SELECT version FROM schema_migrations');
  const applied = new Set(rows.map((r) => r.version));

  for (const m of MIGRATIONS) {
    if (applied.has(m.version)) continue;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(m.sql);
      await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [m.version]);
      await client.query('COMMIT');
      console.log(`Migración ${m.version} aplicada`);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
