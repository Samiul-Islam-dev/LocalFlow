import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const THEME_KEY = 'localflow-theme';

const readTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    return 'light';
  }
  return 'light';
};

const initialState = {
  tasks: [],
  expenses: [],
  loading: true,
  error: null,
  apiOnline: null,
  theme: readTheme(),
  tab: 'tasks'
};

const byDateDesc = (a, b) => new Date(b.date) - new Date(a.date);

const reducer = (state, action) => {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, loading: true, error: null };
    case 'LOAD_SUCCESS':
      return { ...state, loading: false, tasks: action.tasks, expenses: action.expenses };
    case 'FAIL':
      return { ...state, loading: false, error: action.message };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_API':
      return { ...state, apiOnline: action.online };
    case 'SET_TAB':
      return { ...state, tab: action.tab };
    case 'SET_THEME':
      return { ...state, theme: action.theme };
    case 'ADD_TASK':
      return { ...state, tasks: [action.task, ...state.tasks] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((task) => (task._id === action.task._id ? action.task : task))
      };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter((task) => task._id !== action.id) };
    case 'ADD_EXPENSE':
      return { ...state, expenses: [...state.expenses, action.expense].sort(byDateDesc) };
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter((item) => item._id !== action.id) };
    default:
      return state;
  }
};

const request = async (path, options = {}) => {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    throw new Error((body && body.message) || `Request failed (${response.status})`);
  }
  return body;
};

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
    try {
      localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      return;
    }
  }, [state.theme]);

  const checkHealth = useCallback(async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(`${API_URL}/health`, { signal: controller.signal });
      dispatch({ type: 'SET_API', online: response.ok });
    } catch {
      dispatch({ type: 'SET_API', online: false });
    } finally {
      clearTimeout(timer);
    }
  }, []);

  const reload = useCallback(async () => {
    dispatch({ type: 'LOAD_START' });
    try {
      const [tasks, expenses] = await Promise.all([request('/tasks'), request('/expenses')]);
      dispatch({ type: 'LOAD_SUCCESS', tasks, expenses });
    } catch (error) {
      dispatch({ type: 'FAIL', message: error.message });
    }
  }, []);

  useEffect(() => {
    reload();
    checkHealth();
    const timer = setInterval(checkHealth, 20000);
    return () => clearInterval(timer);
  }, [reload, checkHealth]);

  const createTask = useCallback(async (payload) => {
    try {
      const task = await request('/tasks', { method: 'POST', body: JSON.stringify(payload) });
      dispatch({ type: 'ADD_TASK', task });
      return true;
    } catch (error) {
      dispatch({ type: 'FAIL', message: error.message });
      return false;
    }
  }, []);

  const editTask = useCallback(async (id, payload) => {
    try {
      const task = await request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      dispatch({ type: 'UPDATE_TASK', task });
      return true;
    } catch (error) {
      dispatch({ type: 'FAIL', message: error.message });
      return false;
    }
  }, []);

  const moveTask = useCallback(async (task, status) => {
    if (task.status === status) return;
    dispatch({ type: 'UPDATE_TASK', task: { ...task, status } });
    try {
      const saved = await request(`/tasks/${task._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      dispatch({ type: 'UPDATE_TASK', task: saved });
    } catch (error) {
      dispatch({ type: 'UPDATE_TASK', task });
      dispatch({ type: 'FAIL', message: error.message });
    }
  }, []);

  const removeTask = useCallback(async (id) => {
    try {
      await request(`/tasks/${id}`, { method: 'DELETE' });
      dispatch({ type: 'DELETE_TASK', id });
    } catch (error) {
      dispatch({ type: 'FAIL', message: error.message });
    }
  }, []);

  const createExpense = useCallback(async (payload) => {
    try {
      const expense = await request('/expenses', { method: 'POST', body: JSON.stringify(payload) });
      dispatch({ type: 'ADD_EXPENSE', expense });
      return true;
    } catch (error) {
      dispatch({ type: 'FAIL', message: error.message });
      return false;
    }
  }, []);

  const removeExpense = useCallback(async (id) => {
    try {
      await request(`/expenses/${id}`, { method: 'DELETE' });
      dispatch({ type: 'DELETE_EXPENSE', id });
    } catch (error) {
      dispatch({ type: 'FAIL', message: error.message });
    }
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      reload,
      createTask,
      editTask,
      moveTask,
      removeTask,
      createExpense,
      removeExpense,
      setTab: (tab) => dispatch({ type: 'SET_TAB', tab }),
      toggleTheme: () =>
        dispatch({ type: 'SET_THEME', theme: state.theme === 'dark' ? 'light' : 'dark' }),
      clearError: () => dispatch({ type: 'CLEAR_ERROR' })
    }),
    [state, reload, createTask, editTask, moveTask, removeTask, createExpense, removeExpense]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
};
