import { PRIORITIES, STATUSES } from '../constants.js';
import { formatDate, todayISO } from '../lib/format.js';

const PRIORITY_BORDER = {
  low: 'border-l-slate-300 dark:border-l-slate-500',
  medium: 'border-l-amber-400 dark:border-l-amber-400',
  high: 'border-l-red-500 dark:border-l-red-400'
};

const PRIORITY_BADGE = {
  low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  medium: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  high: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300'
};

export default function TaskCard({ task, onEdit, onMove, onDelete }) {
  const index = STATUSES.findIndex((item) => item.id === task.status);
  const priority = PRIORITIES.find((item) => item.id === task.priority);
  const overdue = Boolean(task.dueDate) && task.status !== 'done' && task.dueDate.slice(0, 10) < todayISO();

  const handleDragStart = (event) => {
    event.dataTransfer.setData('text/plain', task._id);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <article
      draggable
      onDragStart={handleDragStart}
      className={`cursor-grab rounded-lg border border-l-4 border-slate-200 bg-white p-3 shadow-sm active:cursor-grabbing dark:border-slate-700 dark:bg-slate-900 dark:shadow-none ${PRIORITY_BORDER[task.priority]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3
          className={`min-w-0 break-words text-sm font-medium ${
            task.status === 'done' ? 'text-slate-500 line-through dark:text-slate-400' : ''
          }`}
        >
          {task.title}
        </h3>
        <span className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${PRIORITY_BADGE[task.priority]}`}>
          {priority ? priority.label : task.priority}
        </span>
      </div>

      {task.dueDate && (
        <p
          className={`mt-2 text-xs ${
            overdue ? 'font-medium text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          Due {formatDate(task.dueDate)}
          {overdue ? ' (overdue)' : ''}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex gap-1">
          <button
            type="button"
            className="btn px-2 py-1 text-xs"
            disabled={index <= 0}
            onClick={() => onMove(task, STATUSES[index - 1].id)}
            aria-label={`Move ${task.title} left`}
          >
            Left
          </button>
          <button
            type="button"
            className="btn px-2 py-1 text-xs"
            disabled={index === STATUSES.length - 1}
            onClick={() => onMove(task, STATUSES[index + 1].id)}
            aria-label={`Move ${task.title} right`}
          >
            Right
          </button>
        </div>
        <div className="flex gap-1">
          <button type="button" className="btn px-2 py-1 text-xs" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button type="button" className="btn px-2 py-1 text-xs" onClick={() => onDelete(task)}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
