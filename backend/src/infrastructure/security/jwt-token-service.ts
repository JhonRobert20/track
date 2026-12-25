import jwt from 'jsonwebtoken';
import type { TokenService } from '../../domain/ports.js';

export class JwtTokenService implements TokenService {
  constructor(private readonly secret: string) {}

  sign(payload: { sub: string }) {
    return jwt.sign(payload, this.secret, { expiresIn: '7d' });
  }

  verify(token: string) {
    try {
      const decoded = jwt.verify(token, this.secret);
      return typeof decoded === 'object' && typeof decoded.sub === 'string' ? { sub: decoded.sub } : null;
    } catch {
      return null;
    }
  }
}
