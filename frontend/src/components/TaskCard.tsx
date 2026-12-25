import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Epic, Task, User } from '../types';
import { Avatar, EpicChip } from './Meta';
import { Priority, TypePill } from './Pills';

interface CardProps {
  task: Task;
  epic?: Epic;
  assignee?: User;
  onClick?: () => void;
  dragging?: boolean;
}

export function TaskCardView({ task, epic, assignee, onClick, dragging }: CardProps) {
  return (
    <div className={`card${dragging ? ' dragging' : ''}`} onClick={onClick}>
      <div className="card-title">{task.title}</div>
      {epic && (
        <div className="card-epic">
          <EpicChip epic={epic} />
        </div>
      )}
      <div className="card-meta">
        <span className="card-left">
          <TypePill type={task.type} />
          <Priority priority={task.priority} />
        </span>
        <span className="card-right">
          <span className="key">{task.key}</span>
          <Avatar user={assignee} />
        </span>
      </div>
    </div>
  );
}

export function SortableTaskCard({ onOpen, ...props }: Omit<CardProps, 'onClick'> & { onOpen: (t: Task) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: props.task.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.35 : 1 }}
      {...attributes}
      {...listeners}
    >
      <TaskCardView {...props} onClick={() => onOpen(props.task)} />
    </div>
  );
}
