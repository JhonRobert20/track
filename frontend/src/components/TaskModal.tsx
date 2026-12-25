import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import {
  displayName,
  PRIORITY_LABEL,
  STATUS_LABEL,
  TYPE_LABEL,
  type Epic,
  type Task,
  type User,
  type TaskPriority,
  type TaskStatus,
  type TaskType,
} from '../types';

interface Props {
  projectId: string;
  /** Tarea a editar; si no hay, se crea una nueva */
  task?: Task | null;
  defaultStatus?: TaskStatus;
  epics: Epic[];
  users: User[];
  onEpicCreated: (epic: Epic) => void;
  onClose: () => void;
  onSaved: (task: Task) => void;
  onDeleted?: (id: string) => void;
}

const NEW_EPIC = '__new__';

export function TaskModal(props: Props) {
  const { projectId, task, defaultStatus = 'backlog', epics, users, onEpicCreated, onClose, onSaved, onDeleted } = props;
  const [epicId, setEpicId] = useState(task?.epicId ?? '');
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId ?? '');
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [type, setType] = useState<TaskType>(task?.type ?? 'task');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium');
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? defaultStatus);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError('El título es obligatorio');
    setSaving(true);
    try {
      const input = {
        title,
        description,
        type,
        priority,
        status,
        epicId: epicId || null,
        assigneeId: assigneeId || null,
      };
      const saved = task ? await api.tasks.update(task.id, input) : await api.tasks.create(projectId, input);
      onSaved(saved);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const chooseEpic = async (value: string) => {
    if (value !== NEW_EPIC) return setEpicId(value);
    const name = window.prompt('Nombre de la nueva épica');
    if (!name?.trim()) return;
    try {
      const epic = await api.epics.create(projectId, name.trim());
      onEpicCreated(epic);
      setEpicId(epic.id);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const remove = async () => {
    if (!task || !confirm(`¿Borrar ${task.key}? No se puede deshacer.`)) return;
    await api.tasks.remove(task.id);
    onDeleted?.(task.id);
    onClose();
  };

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form className="modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-top">
          <span className="muted">{task ? task.key : 'Nueva tarea'}</span>
          <button type="button" className="icon-btn" onClick={onClose} title="Cerrar">
            ✕
          </button>
        </div>
        <input
          className="title-input"
          autoFocus
          placeholder="Título"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="fields">
          <label>
            Tipo
            <select value={type} onChange={(e) => setType(e.target.value as TaskType)}>
              {Object.entries(TYPE_LABEL).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Prioridad
            <select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
              {Object.entries(PRIORITY_LABEL).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label>
            Estado
            <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
              {Object.entries(STATUS_LABEL).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="fields">
          <label>
            Épica
            <select value={epicId} onChange={(e) => chooseEpic(e.target.value)}>
              <option value="">Sin épica</option>
              {epics.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.name}
                </option>
              ))}
              <option value={NEW_EPIC}>+ Nueva épica…</option>
            </select>
          </label>
          <label>
            Responsable
            <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
              <option value="">Sin asignar</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {displayName(u)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <textarea
          placeholder="Descripción"
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {error && <div className="error">{error}</div>}
        <div className="modal-actions">
          {task && (
            <button type="button" className="btn danger" onClick={remove}>
              Borrar
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {task ? 'Guardar' : 'Crear'}
          </button>
        </div>
      </form>
    </div>
  );
}
