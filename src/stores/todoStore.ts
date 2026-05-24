import { create } from "zustand";

export interface TodoItem {
  id: string;
  text: string;
  category: string;
  priority: "high" | "medium" | "low";
  completed: boolean;
  createdAt: number;
}

interface TodoStore {
  todos: TodoItem[];
  filter: "all" | "active" | "completed";
  addTodo: (
    text: string,
    category: string,
    priority: TodoItem["priority"]
  ) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  editTodo: (id: string, updates: Partial<TodoItem>) => void;
  setFilter: (filter: "all" | "active" | "completed") => void;
  clearCompleted: () => void;
}

const STORAGE_KEY = "ai-toolbox-todos";

function loadTodos(): TodoItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

function saveTodos(todos: TodoItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch {
    // storage full or unavailable
  }
}

export const useTodoStore = create<TodoStore>((set, get) => ({
  todos: loadTodos(),
  filter: "all",

  addTodo: (text, category, priority) => {
    const newTodo: TodoItem = {
      id: crypto.randomUUID(),
      text: text.trim(),
      category,
      priority,
      completed: false,
      createdAt: Date.now(),
    };
    const todos = [newTodo, ...get().todos];
    saveTodos(todos);
    set({ todos });
  },

  toggleTodo: (id) => {
    const todos = get().todos.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    saveTodos(todos);
    set({ todos });
  },

  deleteTodo: (id) => {
    const todos = get().todos.filter((t) => t.id !== id);
    saveTodos(todos);
    set({ todos });
  },

  editTodo: (id, updates) => {
    const todos = get().todos.map((t) =>
      t.id === id ? { ...t, ...updates } : t
    );
    saveTodos(todos);
    set({ todos });
  },

  setFilter: (filter) => set({ filter }),

  clearCompleted: () => {
    const todos = get().todos.filter((t) => !t.completed);
    saveTodos(todos);
    set({ todos });
  },
}));