import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';
import { useWorkspace } from '../state/workspace';
import { avatarColor, displayName, type Epic, type Task, type User } from '../types';

/** Épicas del proyecto y usuarios, con búsqueda por id. */
export function useProjectMeta(projectId: string) {
  const { users } = useWorkspace();
  const [epics, setEpics] = useState<Epic[]>([]);

  useEffect(() => {
    setEpics([]);
    api.epics.list(projectId).then(setEpics).catch(() => setEpics([]));
  }, [projectId]);

  const epicById = useMemo(() => new Map(epics.map((e) => [e.id, e])), [epics]);
  const userById = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
  const addEpic = (epic: Epic) => setEpics((prev) => [...prev, epic]);

  return { epics, users, epicById, userById, addEpic };
}

export function EpicChip({ epic }: { epic?: Epic }) {
  if (!epic) return null;
  return (
    <span className="epic-chip" style={{ background: `${epic.color}33`, color: '#37352f' }}>
      <span className="epic-dot" style={{ background: epic.color }} />
      {epic.name}
    </span>
  );
}

export function Avatar({ user, size = 22 }: { user?: User; size?: number }) {
  if (!user) return null;
  return (
    <span
      className="avatar"
      title={displayName(user)}
      style={{ width: size, height: size, fontSize: size * 0.5, background: avatarColor(user), color: '#fff' }}
    >
      {user.username.charAt(0).toUpperCase()}
    </span>
  );
}

/** Valores especiales del filtro: '' = todas, 'none' = sin asignar / sin épica */
export interface MetaFilter {
  epic: string;
  assignee: string;
}

export const matchesMeta = (t: Task, f: MetaFilter) =>
  (!f.epic || (f.epic === 'none' ? !t.epicId : t.epicId === f.epic)) &&
  (!f.assignee || (f.assignee === 'none' ? !t.assigneeId : t.assigneeId === f.assignee));

export function MetaFilters({
  value,
  onChange,
  epics,
  users,
}: {
  value: MetaFilter;
  onChange: (f: MetaFilter) => void;
  epics: Epic[];
  users: User[];
}) {
  return (
    <>
      <select className="input" value={value.epic} onChange={(e) => onChange({ ...value, epic: e.target.value })}>
        <option value="">Épica</option>
        {epics.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
          </option>
        ))}
        <option value="none">Sin épica</option>
      </select>
      <select
        className="input"
        value={value.assignee}
        onChange={(e) => onChange({ ...value, assignee: e.target.value })}
      >
        <option value="">Responsable</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {displayName(u)}
          </option>
        ))}
        <option value="none">Sin asignar</option>
      </select>
    </>
  );
}
