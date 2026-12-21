import Navbar from './components/Navbar.jsx';
import TaskBoard from './components/TaskBoard.jsx';
import ExpenseTracker from './components/ExpenseTracker.jsx';
import { useApp } from './context/AppContext.jsx';

export default function App() {
  const { tab, error, clearError, reload } = useApp();

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6">
        {error && (
          <div
            role="alert"
            className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200"
          >
            <span>{error}</span>
            <span className="flex gap-2">
              <button type="button" className="btn px-2 py-1 text-xs" onClick={reload}>
                Retry
              </button>
              <button type="button" className="btn px-2 py-1 text-xs" onClick={clearError}>
                Dismiss
              </button>
            </span>
          </div>
        )}
        {tab === 'tasks' ? <TaskBoard /> : <ExpenseTracker />}
      </main>
    </div>
  );
}
