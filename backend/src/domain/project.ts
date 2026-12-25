export interface Project {
  id: string;
  /** Prefijo corto de las tareas, p. ej. NIDO → NIDO-12 */
  key: string;
  name: string;
  color: string;
  createdAt: Date;
}

/** "Mi Proyecto Ñandú" → "MIPR" */
export function deriveProjectKey(name: string): string {
  const letters = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const key = letters.slice(0, 4);
  return /^[A-Z]/.test(key) && key.length >= 2 ? key : `P${key}`.padEnd(2, 'X');
}
