import type { Repositories } from '../../domain/ports.js';
import { createMemoryRepositories } from './memory/memory-repositories.js';
import { createPostgresRepositories } from './postgres/pg-repositories.js';

export type DbDriver = 'postgres' | 'memory';

/**
 * Único punto donde se elige la base de datos.
 * Para añadir otra (MySQL, SQLite, Mongo…): crea una carpeta con su adaptador
 * que implemente los puertos de domain/ports.ts y añade un caso aquí.
 */
export async function createRepositories(driver: DbDriver, databaseUrl?: string): Promise<Repositories> {
  switch (driver) {
    case 'postgres':
      if (!databaseUrl) throw new Error('Falta DATABASE_URL');
      return createPostgresRepositories(databaseUrl);
    case 'memory':
      return createMemoryRepositories();
    default:
      throw new Error(`DB_DRIVER desconocido: ${driver satisfies never}`);
  }
}
