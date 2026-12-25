export type DomainErrorCode = 'NOT_FOUND' | 'VALIDATION' | 'UNAUTHORIZED' | 'CONFLICT';

export class DomainError extends Error {
  constructor(
    message: string,
    readonly code: DomainErrorCode,
  ) {
    super(message);
    this.name = 'DomainError';
  }
}

export const notFound = (what: string) => new DomainError(`${what} no encontrado`, 'NOT_FOUND');
export const invalid = (message: string) => new DomainError(message, 'VALIDATION');
export const unauthorized = (message = 'No autorizado') => new DomainError(message, 'UNAUTHORIZED');
export const conflict = (message: string) => new DomainError(message, 'CONFLICT');
