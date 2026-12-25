import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { AddInline } from '../components/AddInline';
import { Header } from '../components/Header';
import { matchesMeta, MetaFilters, useProjectMeta, type MetaFilter } from '../components/Meta';
import { SortableTaskCard, TaskCardView } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';
import { useWorkspace } from '../state/workspace';
import {
  BOARD_COLUMNS,
  PRIORITY_LABEL,
  STATUS_LABEL,
  TYPE_LABEL,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type TaskType,
} from '../types';

type Columns = Record<string, string[]>;
const STEP = 1000;

function buildColumns(tasks: Task[]): Columns {
  const cols: Columns = Object.fromEntries(BOARD_COLUMNS.map((s) => [s, [] as string[]]));
  for (const t of [...tasks].sort((a, b) => a.position - b.position)) cols[t.status]?.push(t.id);
  return cols;
}

export function Board() {
  const { projectId = '' } = useParams();
  const { projects } = useWorkspace();
  const project = projects.find((p) => p.id === projectId);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TaskType | ''>('');
  const [prioFilter, setPrioFilter] = useState<TaskPriority | ''>('');
  const [metaFilter, setMetaFilter] = useState<MetaFilter>({ epic: '', assignee: '' });
  const meta = useProjectMeta(projectId);
  const [columns, setColumns] = useState<Columns>(buildColumns([]));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [modal, setModal] = useState<{ task?: Task; status?: TaskStatus } | null>(null);
  const [adding, setAdding] = useState<TaskStatus | null>(null);

  const reload = () =>
    api.tasks
      .list(projectId)
      .then(setTasks)
      .catch((e: Error) => setError(e.message));

  useEffect(() => {
    setTasks([]);
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter(
      (t) =>
        (!typeFilter || t.type === typeFilter) &&
        (!prioFilter || t.priority === prioFilter) &&
        matchesMeta(t, metaFilter) &&
        (!q || `${t.key} ${t.title}`.toLowerCase().includes(q)),
    );
  }, [tasks, search, typeFilter, prioFilter, metaFilter]);

  // Mientras se arrastra, las columnas son estado local; al soltar se recalculan desde las tareas.
  useEffect(() => {
    if (!activeId) setColumns(buildColumns(visible));
  }, [visible, activeId]);

  const byId = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);
  const backlogCount = tasks.filter((t) => t.status === 'backlog').length;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const findColumn = (id: UniqueIdentifier): string | undefined => {
    const key = String(id);
    if (key in columns) return key;
    return Object.keys(columns).find((c) => columns[c].includes(key));
  };

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const from = findColumn(active.id);
    const to = findColumn(over.id);
    if (!from || !to || from === to) return;
    setColumns((prev) => {
      const id = String(active.id);
      const toIds = [...prev[to]];
      const overIndex = toIds.indexOf(String(over.id));
      toIds.splice(overIndex >= 0 ? overIndex : toIds.length, 0, id);
      return { ...prev, [from]: prev[from].filter((x) => x !== id), [to]: toIds };
    });
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const id = String(active.id);
    const col = findColumn(id);
    const task = byId.get(id);
    setActiveId(null);
    if (!over || !col || !task) return;

    let ids = columns[col];
    if (findColumn(over.id) === col) {
      const from = ids.indexOf(id);
      const to = ids.indexOf(String(over.id));
      if (to >= 0 && from !== to) ids = arrayMove(ids, from, to);
    }

    const status = col as TaskStatus;
    const original = buildColumns(visible)[col];
    if (task.status === status && original.join() === ids.join()) return; // no se ha movido

    const i = ids.indexOf(id);
    const prev = byId.get(ids[i - 1])?.position;
    const next = byId.get(ids[i + 1])?.position;
    const position =
      prev === undefined && next === undefined
        ? STEP
        : prev === undefined
          ? next! - STEP
          : next === undefined
            ? prev + STEP
            : (prev + next) / 2;

    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status, position } : t)));
    api.tasks.move(id, status, position).catch((e: Error) => {
      setError(e.message);
      reload();
    });
  };

  const upsert = (task: Task) =>
    setTasks((ts) => (ts.some((t) => t.id === task.id) ? ts.map((t) => (t.id === task.id ? task : t)) : [...ts, task]));

  const addTask = async (status: TaskStatus, title: string) => {
    // Con un filtro de épica o responsable activo, la tarea nueva lo hereda (si no, desaparecería de la vista).
    const epicId = metaFilter.epic && metaFilter.epic !== 'none' ? metaFilter.epic : null;
    const assigneeId = metaFilter.assignee && metaFilter.assignee !== 'none' ? metaFilter.assignee : null;
    upsert(await api.tasks.create(projectId, { title, status, epicId, assigneeId }));
  };

  const activeTask = activeId ? byId.get(activeId) : undefined;

  return (
    <div className="view">
      <Header
        crumb={`${project?.name ?? ''} / Tablero`}
        title="Tablero"
        actions={
          <button className="btn primary" onClick={() => setModal({ status: 'todo' })}>
            + Nueva tarea
          </button>
        }
      />

      <div className="filters">
        <input
          className="input search"
          placeholder="Buscar tareas…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className="input" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as TaskType | '')}>
          <option value="">Tipo</option>
          {Object.entries(TYPE_LABEL).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={prioFilter}
          onChange={(e) => setPrioFilter(e.target.value as TaskPriority | '')}
        >
          <option value="">Prioridad</option>
          {Object.entries(PRIORITY_LABEL).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <MetaFilters value={metaFilter} onChange={setMetaFilter} epics={meta.epics} users={meta.users} />
        <Link className="muted small" to={`/p/${projectId}/backlog`}>
          {backlogCount} en el backlog →
        </Link>
      </div>

      {error && <div className="error banner">{error}</div>}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <div className="board">
          {BOARD_COLUMNS.map((status) => (
            <Column
              key={status}
              status={status}
              ids={columns[status] ?? []}
              byId={byId}
              meta={meta}
              onOpen={(task) => setModal({ task })}
              adding={adding === status}
              onStartAdd={() => setAdding(status)}
              onStopAdd={() => setAdding(null)}
              onAdd={(title) => addTask(status, title)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask ? (
            <TaskCardView
              task={activeTask}
              epic={meta.epicById.get(activeTask.epicId ?? '')}
              assignee={meta.userById.get(activeTask.assigneeId ?? '')}
              dragging
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {modal && (
        <TaskModal
          projectId={projectId}
          task={modal.task}
          defaultStatus={modal.status}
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

function Column(props: {
  status: TaskStatus;
  ids: string[];
  byId: Map<string, Task>;
  meta: ReturnType<typeof useProjectMeta>;
  onOpen: (task: Task) => void;
  adding: boolean;
  onStartAdd: () => void;
  onStopAdd: () => void;
  onAdd: (title: string) => Promise<void>;
}) {
  const { status, ids, byId, meta, onOpen, adding, onStartAdd, onStopAdd, onAdd } = props;
  const { setNodeRef } = useDroppable({ id: status });

  return (
    <section className="column">
      <div className="column-header">
        {STATUS_LABEL[status]}
        <span className="count">{ids.length}</span>
      </div>
      <SortableContext id={status} items={ids} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="column-body">
          {ids.map((id) => {
            const task = byId.get(id);
            return task ? (
              <SortableTaskCard
                key={id}
                task={task}
                epic={meta.epicById.get(task.epicId ?? '')}
                assignee={meta.userById.get(task.assigneeId ?? '')}
                onOpen={onOpen}
              />
            ) : null;
          })}
        </div>
      </SortableContext>
      {adding ? (
        <AddInline placeholder="Título y Enter" onAdd={onAdd} onClose={onStopAdd} />
      ) : (
        <button className="add-btn" onClick={onStartAdd}>
          + Añadir tarea
        </button>
      )}
    </section>
  );
}
