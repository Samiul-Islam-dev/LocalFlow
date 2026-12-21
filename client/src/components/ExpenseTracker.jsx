import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { formatAmount, formatDate } from '../lib/format.js';
import ExpenseForm from './ExpenseForm.jsx';

export default function ExpenseTracker() {
  const { expenses, loading, removeExpense } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const totals = useMemo(() => {
    const sum = (type) =>
      expenses.filter((item) => item.type === type).reduce((total, item) => total + item.amount, 0);
    const income = sum('income');
    const expense = sum('expense');
    return { income, expense, balance: income - expense };
  }, [expenses]);

  const categories = useMemo(() => [...new Set(expenses.map((item) => item.category))].sort(), [expenses]);
  const activeCategory = categories.includes(category) ? category : 'all';

  const spending = useMemo(() => {
    const byCategory = {};
    expenses
      .filter((item) => item.type === 'expense')
      .forEach((item) => {
        byCategory[item.category] = (byCategory[item.category] || 0) + item.amount;
      });
    const rows = Object.entries(byCategory)
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
    const max = rows.length ? rows[0].total : 0;
    return rows.map((row) => ({ ...row, width: max ? Math.round((row.total / max) * 100) : 0 }));
  }, [expenses]);

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return expenses.filter(
      (item) =>
        (activeCategory === 'all' || item.category === activeCategory) &&
        (!query || item.title.toLowerCase().includes(query) || item.category.toLowerCase().includes(query))
    );
  }, [expenses, search, activeCategory]);

  const handleDelete = (item) => {
    if (window.confirm(`Delete "${item.title}"?`)) removeExpense(item._id);
  };

  const summary = [
    { label: 'Total balance', value: totals.balance, accent: 'border-t-slate-900 dark:border-t-slate-100' },
    { label: 'Income', value: totals.income, accent: 'border-t-blue-600 dark:border-t-blue-400' },
    { label: 'Expense', value: totals.expense, accent: 'border-t-slate-400 dark:border-t-slate-500' }
  ];

  return (
    <section aria-label="Expense tracker">
      <div className="mb-5">
        <h2 className="text-xl font-semibold">Expenses</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Track income and spending, then filter by category or search by title.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {summary.map((item) => (
          <div key={item.label} className={`card border-t-2 p-4 ${item.accent}`}>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{formatAmount(item.value)}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-1">
          <ExpenseForm categories={categories} />

          {spending.length > 0 && (
            <div className="card p-4">
              <h3 className="mb-3 text-sm font-semibold">Spending by category</h3>
              <ul className="flex flex-col gap-3">
                {spending.map((row) => (
                  <li key={row.name}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-medium">{row.name}</span>
                      <span className="tabular-nums text-slate-500 dark:text-slate-400">
                        {formatAmount(row.total)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700">
                      <div className="h-1.5 rounded-full bg-blue-600" style={{ width: `${row.width}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="input"
              placeholder="Search entries"
              aria-label="Search entries"
            />
            <select
              value={activeCategory}
              onChange={(event) => setCategory(event.target.value)}
              className="input sm:w-48"
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="card divide-y divide-slate-200 dark:divide-slate-700">
            {loading && expenses.length === 0 ? (
              <p className="p-4 text-sm text-slate-500 dark:text-slate-400">Loading entries...</p>
            ) : visible.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No entries found. Add one using the form.
              </p>
            ) : (
              visible.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 p-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-700">{item.category}</span>
                      <span className="ml-2">{formatDate(item.date)}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        item.type === 'income' ? 'text-blue-700 dark:text-blue-300' : ''
                      }`}
                    >
                      {item.type === 'income' ? '+' : '-'}
                      {formatAmount(item.amount)}
                    </span>
                    <button type="button" className="btn px-2 py-1 text-xs" onClick={() => handleDelete(item)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
