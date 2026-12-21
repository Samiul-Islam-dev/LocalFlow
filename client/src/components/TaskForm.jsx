import { useState } from 'react';
import { PRIORITIES, STATUSES } from '../constants.js';
import { useApp } from '../context/AppContext.jsx';

export default function TaskForm({ task, onClose }) {
  const { createTask, editTask } = useApp();
  const [form, setForm] = useState({
    title: task ? task.title : '',
    priority: task ? task.priority : 'medium',
    status: task ? task.status : 'todo',
    dueDate: task && task.dueDate ? task.dueDate.slice(0, 10) : ''
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) return setError('Title is required');
    if (title.length > 120) return setError('Title must be 120 characters or fewer');

    setError('');
    setSaving(true);
    const payload = {
      title,
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate || null
    };
    const ok = task ? await editTask(task._id, payload) : await createTask(payload);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <form onSubmit={submit} className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4" noValidate>
      <div className="sm:col-span-2">
        <label htmlFor="task-title" className="label">
          Title
        </label>
        <input
          id="task-title"
          name="title"
          value={form.title}
          onChange={update}
          maxLength={120}
          className="input"
          placeholder="What needs to be done"
          autoFocus
        />
      </div>
      <div>
        <label htmlFor="task-priority" className="label">
          Priority
        </label>
        <select id="task-priority" name="priority" value={form.priority} onChange={update} className="input">
          {PRIORITIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="task-status" className="label">
          Status
        </label>
        <select id="task-status" name="status" value={form.status} onChange={update} className="input">
          {STATUSES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="task-due" className="label">
          Due date
        </label>
        <input id="task-due" name="dueDate" type="date" value={form.dueDate} onChange={update} className="input" />
      </div>
      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3 lg:justify-end">
        {error && <p className="mr-auto text-sm text-red-600 dark:text-red-400">{error}</p>}
        <button type="button" className="btn" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving' : task ? 'Save changes' : 'Add task'}
        </button>
      </div>
    </form>
  );
}
