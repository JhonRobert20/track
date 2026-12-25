import { PRIORITY_LABEL, STATUS_LABEL, TYPE_LABEL, type TaskPriority, type TaskStatus, type TaskType } from '../types';

export function TypePill({ type }: { type: TaskType }) {
  return <span className={`pill type-${type}`}>{TYPE_LABEL[type]}</span>;
}

export function StatusPill({ status }: { status: TaskStatus }) {
  return <span className={`pill status-${status}`}>{STATUS_LABEL[status]}</span>;
}

export function Priority({ priority }: { priority: TaskPriority }) {
  return (
    <span className="priority">
      <span className={`dot prio-${priority}`} />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}
