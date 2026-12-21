import { useApp } from '../context/AppContext.jsx';

const TABS = [
  { id: 'tasks', label: 'Tasks' },
  { id: 'expenses', label: 'Expenses' }
];

export default function Navbar() {
  const { tab, setTab, theme, toggleTheme, apiOnline } = useApp();

  const dotClass =
    apiOnline === null ? 'bg-slate-400' : apiOnline ? 'bg-green-500' : 'bg-red-500';
  const statusText = apiOnline === null ? 'Checking' : apiOnline ? 'API online' : 'API offline';

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
        <div className="flex items-center gap-5">
          <span className="text-base font-semibold tracking-tight">LocalFlow</span>
          <nav className="flex gap-1" aria-label="Sections">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-current={tab === item.id ? 'page' : undefined}
                className={`rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  tab === item.id
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span
            className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
            title={statusText}
          >
            <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
            <span className="hidden sm:inline">{statusText}</span>
            <span className="sr-only sm:hidden">{statusText}</span>
          </span>
          <button type="button" className="btn" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>
      </div>
    </header>
  );
}
