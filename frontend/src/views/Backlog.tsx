import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';
import { AddInline } from '../components/AddInline';
import { Header } from '../components/Header';
import { Avatar, EpicChip, matchesMeta, MetaFilters, useProjectMeta, type MetaFilter } from '../components/Meta';
import { Priority, StatusPill, TypePill } from '../components/Pills';
import { TaskModal } from '../components/TaskModal';
import { useWorkspace } from '../state/workspace';
import type { Task, TaskStatus } from '../types';

export function Backlog() {
  const { projectId = '' } = useParams();
  const { projects } = useWorkspace();
  const project = projects.find((p) => p.id === projectId);
  const meta = useProjectMeta(projectId);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<{ task?: Task } | null>(null);
  const [adding, setAdding] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [filter, setFilter] = useState<MetaFilter>({ epic: '', assignee: '' });

  useEffect(() => {
    setTasks([]);
    api.tasks
      .list(projectId)
      .then(setTasks)
      .catch((e: Error) => setError(e.message));
  }, [projectId]);

  const upsert = (task: Task) =>
    setTasks((ts) => (ts.some((t) => t.id === task.id) ? ts.map((t) => (t.id === task.id ? task : t)) : [...ts, task]));

  const setStatus = async (task: Task, status: TaskStatus) => {
    try {
      upsert(await api.tasks.update(task.id, { status }));
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const visible = tasks.filter((t) => matchesMeta(t, filter));
  const byPosition = (a: Task, b: Task) => a.position - b.position;
  const backlog = visible.filter((t) => t.status === 'backlog').sort(byPosition);
  const onBoard = visible.filter((t) => t.status !== 'backlog').sort((a, b) => a.number - b.number);

  // Al crear desde la fila rápida con un filtro activo, la tarea hereda esa épica y responsable.
  const inherit = {
    epicId: filter.epic && filter.epic !== 'none' ? filter.epic : null,
    assigneeId: filter.assignee && filter.assignee !== 'none' ? filter.assignee : null,
  };

  const row = (t: Task, action: { label: string; status: TaskStatus }) => (
    <div key={t.id} className="row" onClick={() => setModal({ task: t })}>
      <span className="c-key">{t.key}</span>
      <span className="c-title">{t.title}</span>
      <span className="c-epic">
        <EpicChip epic={meta.epicById.get(t.epicId ?? '')} />
      </span>
      <span className="c-who">
        <Avatar user={meta.userById.get(t.assigneeId ?? '')} />
      </span>
      <span className="c-type">
        <TypePill type={t.type} />
      </span>
      <span className="c-prio">
        <Priority priority={t.priority} />
      </span>
      <span className="c-status">
        <StatusPill status={t.status} />
      </span>
      <span className="c-action">
        <button
          className="link"
          onClick={(e) => {
            e.stopPropagation();
            setStatus(t, action.status);
          }}
        >
          {action.label}
        </button>
      </span>
    </div>
  );

  return (
    <div className="view">
      <Header
        crumb={`${project?.name ?? ''} / Backlog`}
        title="Backlog"
        actions={
          <button className="btn primary" onClick={() => setModal({})}>
            + Nueva tarea
          </button>
        }
      />
      <div className="filters">
        <MetaFilters value={filter} onChange={setFilter} epics={meta.epics} users={meta.users} />
        <span className="muted small">{backlog.length} en el backlog</span>
      </div>
      {error && <div className="error banner">{error}</div>}

      <div className="table">
        <div className="row head">
          <span className="c-key">Clave</span>
          <span className="c-title">Título</span>
          <span className="c-epic">Épica</span>
          <span className="c-who">Resp.</span>
          <span className="c-type">Tipo</span>
          <span className="c-prio">Prioridad</span>
          <span className="c-status">Estado</span>
          <span className="c-action" />
        </div>
        {backlog.map((t) => row(t, { label: 'Mover al tablero →', status: 'todo' }))}
        {backlog.length === 0 && <div className="row empty-row muted">No hay tareas en el backlog con estos filtros.</div>}
        <div className="add-row">
          {adding ? (
            <AddInline
              placeholder="Título y Enter"
              onAdd={async (title) => upsert(await api.tasks.create(projectId, { title, status: 'backlog', ...inherit }))}
              onClose={() => setAdding(false)}
            />
          ) : (
            <button className="add-btn" onClick={() => setAdding(true)}>
              + Añadir al backlog
            </button>
          )}
        </div>

        <button className="section-toggle" onClick={() => setShowBoard((v) => !v)}>
          {showBoard ? '▾' : '▸'} En el tablero ({onBoard.length})
        </button>
        {showBoard && onBoard.map((t) => row(t, { label: '← Devolver al backlog', status: 'backlog' }))}
      </div>

      {modal && (
        <TaskModal
          projectId={projectId}
          task={modal.task}
          defaultStatus="backlog"
          epics={meta.epics}
          users={meta.users}
          onEpicCreated={meta.addEpic}
          onClose={() => setModal(null)}
          onSaved={upsert}
          onDeleted={(id) => setTasks((ts) => ts.filter((t) => t.id !== id))}
        />
      )}
    </div>
  );
}
