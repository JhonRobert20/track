/**
 * Pone una contraseña nueva a un usuario (por si alguien la olvida). Sin mínimo de longitud.
 *
 *   docker compose exec -e NEW_PASSWORD=… api npx tsx src/tools/set-password.ts <usuario>
 */
import { createRepositories, type DbDriver } from '../infrastructure/persistence/index.js';
import { BcryptPasswordHasher } from '../infrastructure/security/bcrypt-password-hasher.js';

const username = process.argv[2];
const password = process.env.NEW_PASSWORD;
if (!username || !password) {
  console.error('Uso: NEW_PASSWORD=… npx tsx src/tools/set-password.ts <usuario>');
  process.exit(1);
}

const repos = await createRepositories(
  (process.env.DB_DRIVER ?? 'postgres') as DbDriver,
  process.env.DATABASE_URL ?? 'postgres://track:track@localhost:5433/track',
);
try {
  const user = await repos.users.findByUsername(username);
  if (!user) throw new Error(`No existe el usuario ${username}`);
  await repos.users.update({ ...user, passwordHash: await new BcryptPasswordHasher().hash(password) });
  console.log(`Contraseña de ${username} cambiada.`);
} finally {
  await repos.close();
}
