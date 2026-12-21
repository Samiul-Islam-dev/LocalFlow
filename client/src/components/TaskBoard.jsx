import { useMemo, useState } from 'react';
import { STATUSES } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';
import { todayISO } from '../lib/format.js';
import TaskCard from './TaskCard.jsx';
import TaskForm from './TaskForm.jsx';

const DOT = { todo: 'bg-slate-400', 'in-progress': 'bg-blue-500', done: 'bg-green-500' };

export default function TaskBoard() {
  const { tasks, loading, moveTask, removeTask } = useApp();
  const [editing, setEditing] = useState(null);
  const [overColumn, setOverColumn] = useState(null);

  const grouped = useMemo(
    () =>
      STATUSES.reduce(
        (acc, status) => ({ ...acc, [status.id]: tasks.filter((task) => task.status === status.id) }),
        {}
      ),
    [tasks]
  );

  const stats = useMemo(() => {
    const today = todayISO();
    const overdue = tasks.filter(
      (task) => task.status !== 'done' && task.dueDate && task.dueDate.slice(0, 10) < today
    ).length;
    return [
      { label: 'Total tasks', value: tasks.length },
      { label: 'In progress', value: grouped['in-progress'].length },
      { label: 'Completed', value: grouped.done.length },
      { label: 'Overdue', value: overdue, alert: overdue > 0 }
    ];
  }, [tasks, grouped]);

  const handleDrop = (event, status) => {
    event.preventDefault();
    setOverColumn(null);
    const id = event.dataTransfer.getData('text/plain');
    const task = tasks.find((item) => item._id === id);
    if (task) moveTask(task, status);
  };

  const handleDragLeave = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOverColumn(null);
  };

  const handleDelete = (task) => {
    if (window.confirm(`Delete "${task.title}"?`)) removeTask(task._id);
  };

  return (
    <section aria-label="Task board">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Tasks</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Drag cards between columns, or use the Left and Right buttons.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          New task
        </button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className="card px-4 py-3">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
            <p
              className={`mt-1 text-2xl font-semibold tabular-nums ${
                item.alert ? 'text-red-600 dark:text-red-400' : ''
              }`}
            >
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {editing && (
        <TaskForm
          key={editing === 'new' ? 'new' : editing._id}
          task={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}

      {loading && tasks.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading tasks...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {STATUSES.map((status) => (
            <div
              key={status.id}
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                if (overColumn !== status.id) setOverColumn(status.id);
              }}
              onDragLeave={handleDragLeave}
              onDrop={(event) => handleDrop(event, status.id)}
              className={`rounded-lg border p-3 ${
                overColumn === status.id
                  ? 'border-blue-500 bg-blue-50 dark:bg-slate-800'
                  : 'border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <span className={`h-2 w-2 rounded-full ${DOT[status.id]}`} aria-hidden="true" />
                  {status.label}
                </h3>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                  {grouped[status.id].length}
                </span>
              </div>
              <div className="flex min-h-[5rem] flex-col gap-2">
                {grouped[status.id].length === 0 && (
                  <div className="rounded-md border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400 dark:border-slate-600 dark:text-slate-500">
                    Drop tasks here
                  </div>
                )}
                {grouped[status.id].map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={setEditing}
                    onMove={moveTask}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
