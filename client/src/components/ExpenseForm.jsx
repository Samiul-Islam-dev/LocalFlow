import { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { todayISO } from '../lib/format.js';

const emptyForm = () => ({ title: '', amount: '', type: 'expense', category: '', date: todayISO() });

export default function ExpenseForm({ categories }) {
  const { createExpense } = useApp();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const title = form.title.trim();
    const amount = Number(form.amount);
    const category = form.category.trim();

    if (!title) return setError('Title is required');
    if (title.length > 120) return setError('Title must be 120 characters or fewer');
    if (form.amount === '' || !Number.isFinite(amount) || amount <= 0) {
      return setError('Amount must be greater than 0');
    }
    if (category.length > 40) return setError('Category must be 40 characters or fewer');
    if (!form.date) return setError('Date is required');

    setError('');
    setSaving(true);
    const ok = await createExpense({ title, amount, type: form.type, category, date: form.date });
    setSaving(false);
    if (ok) setForm(emptyForm());
  };

  return (
    <form onSubmit={submit} className="card grid gap-3 p-4" noValidate>
      <h3 className="text-sm font-semibold">Add entry</h3>
      <div>
        <label htmlFor="exp-title" className="label">
          Title
        </label>
        <input
          id="exp-title"
          name="title"
          value={form.title}
          onChange={update}
          maxLength={120}
          className="input"
          placeholder="Groceries, Salary"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="exp-amount" className="label">
            Amount
          </label>
          <input
            id="exp-amount"
            name="amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={form.amount}
            onChange={update}
            className="input"
            placeholder="0.00"
          />
        </div>
        <div>
          <label htmlFor="exp-type" className="label">
            Type
          </label>
          <select id="exp-type" name="type" value={form.type} onChange={update} className="input">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="exp-category" className="label">
            Category
          </label>
          <input
            id="exp-category"
            name="category"
            list="expense-categories"
            value={form.category}
            onChange={update}
            maxLength={40}
            className="input"
            placeholder="General"
          />
          <datalist id="expense-categories">
            {categories.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="exp-date" className="label">
            Date
          </label>
          <input id="exp-date" name="date" type="date" value={form.date} onChange={update} className="input" />
        </div>
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Saving' : 'Add entry'}
      </button>
    </form>
  );
}
