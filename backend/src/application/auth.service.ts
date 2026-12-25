import { randomUUID } from 'node:crypto';
import { conflict, invalid, unauthorized } from '../domain/errors.js';
import type { PasswordHasher, TokenService, UserRepository } from '../domain/ports.js';
import { toPublicUser, type PublicUser } from '../domain/user.js';

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  async login(username: string, password: string): Promise<{ token: string; user: PublicUser }> {
    const user = await this.users.findByUsername(username.trim());
    if (!user || !(await this.hasher.verify(password, user.passwordHash))) {
      throw unauthorized('Usuario o contraseña incorrectos');
    }
    return { token: this.tokens.sign({ sub: user.id }), user: toPublicUser(user) };
  }

  async verify(token: string): Promise<PublicUser> {
    const payload = this.tokens.verify(token);
    const user = payload ? await this.users.findById(payload.sub) : null;
    if (!user) throw unauthorized('Sesión no válida');
    return toPublicUser(user);
  }

  async listUsers(): Promise<PublicUser[]> {
    return (await this.users.list()).map(toPublicUser);
  }

  async changePassword(userId: string, current: string, next: string): Promise<void> {
    const user = await this.users.findById(userId);
    if (!user || !(await this.hasher.verify(current, user.passwordHash))) {
      throw invalid('La contraseña actual no es correcta');
    }
    if (next.length < 6) throw invalid('La nueva contraseña debe tener al menos 6 caracteres');
    await this.users.update({ ...user, passwordHash: await this.hasher.hash(next) });
  }

  async createUser(username: string, password: string, isAdmin = false): Promise<PublicUser> {
    if (await this.users.findByUsername(username.trim())) throw conflict(`Ya existe el usuario ${username}`);
    const user = {
      id: randomUUID(),
      username: username.trim(),
      passwordHash: await this.hasher.hash(password),
      isAdmin,
      createdAt: new Date(),
    };
    await this.users.create(user);
    return toPublicUser(user);
  }
}
