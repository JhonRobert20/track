import bcrypt from 'bcryptjs';
import type { PasswordHasher } from '../../domain/ports.js';

export class BcryptPasswordHasher implements PasswordHasher {
  hash(plain: string) {
    return bcrypt.hash(plain, 10);
  }
  verify(plain: string, hash: string) {
    return bcrypt.compare(plain, hash);
  }
}
