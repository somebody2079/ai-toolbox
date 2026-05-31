import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import GlassCard from "./GlassCard";
import { useTodoStore, type TodoItem } from "../stores/todoStore";
import {
  Plus,
  Trash2,
  Pencil,
  X,
  ListTodo,
  Flag,
  Filter,
  ChevronDown,
} from "lucide-react";
import { clsx } from "clsx";

const CATEGORIES = ["工作", "学习", "生活", "项目", "其他"];
const priorityConfig = {
  high: { label: "高", color: "text-red-400 bg-red-500/10", icon: Flag },
  medium: { label: "中", color: "text-yellow-400 bg-yellow-500/10", icon: Flag },
  low: { label: "低", color: "text-slate-400 bg-slate-500/10", icon: Flag },
};

function TodoInput() {
  const addTodo = useTodoStore((s) => s.addTodo);
  const [text, setText] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [priority, setPriority] = useState<TodoItem["priority"]>("medium");
  const [showCategory, setShowCategory] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (categoryRef.current && !categoryRef.current.contains(e.target as Node)) {
        setShowCategory(false);
      }
    }
    if (showCategory) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [showCategory]);

  const handleAdd = useCallback(() => {
    if (!text.trim()) return;
    addTodo(text, category, priority);
    setText("");
    inputRef.current?.focus();
  }, [text, category, priority, addTodo]);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="添加新任务..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-accent-cyan/30 transition-colors"
        />
        <button
          onClick={handleAdd}
          disabled={!text.trim()}
          className="gradient-btn p-2.5 rounded-xl text-white disabled:opacity-40 transition-all"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {/* Category Selector */}
        <div className="relative" ref={categoryRef}>
          <button
            onClick={() => setShowCategory(!showCategory)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs bg-white/5 text-slate-400 hover:text-white transition-colors"
          >
            {category}
            <ChevronDown size={12} />
          </button>
          {showCategory && (
            <div className="absolute top-full mt-1 left-0 z-20 p-1.5 rounded-xl bg-black/80 backdrop-blur-xl border border-white/10 shadow-xl min-w-[120px]">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => {
                    setCategory(c);
                    setShowCategory(false);
                  }}
                  className={clsx(
                    "block w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors",
                    c === category
                      ? "bg-accent-cyan/10 text-accent-cyan"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Priority Buttons */}
        {(Object.entries(priorityConfig) as [TodoItem["priority"], typeof priorityConfig["high"]][]).map(
          ([key, config]) => {
            const Icon = config.icon;
            return (
              <button
                key={key}
                onClick={() => setPriority(key)}
                className={clsx(
                  "flex items-center gap-1 px-3 py-1.5 rounded-full text-xs transition-all",
                  priority === key
                    ? `${config.color}`
                    : "bg-white/5 text-slate-500 hover:text-white"
                )}
              >
                <Icon size={12} />
                {config.label}
              </button>
            );
          }
        )}
      </div>
    </div>
  );
}

function TodoItemView({ todo }: { todo: TodoItem }) {
  const { toggleTodo, deleteTodo, editTodo } = useTodoStore();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const config = priorityConfig[todo.priority];
  const PIcon = config.icon;

  const handleSave = useCallback(() => {
    if (editText.trim()) {
      editTodo(todo.id, { text: editText.trim() });
    }
    setEditing(false);
  }, [editText, todo.id, editTodo]);

  return (
    <div
      className={clsx(
        "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group",
        todo.completed
          ? "bg-white/[0.02]"
          : "bg-white/[0.04] hover:bg-white/[0.06]"
      )}
    >
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id)}
        className="custom-checkbox"
      />

      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
              if (e.key === "Escape") setEditing(false);
            }}
            onBlur={handleSave}
            autoFocus
            className="w-full px-2 py-1 rounded-lg bg-black/50 border border-accent-cyan/30 text-sm text-slate-200 focus:outline-none"
          />
        ) : (
          <div className="flex items-center gap-2">
            <span
              className={clsx(
                "text-sm transition-all",
                todo.completed
                  ? "text-slate-600 line-through"
                  : "text-slate-200"
              )}
              onDoubleClick={() => {
                setEditText(todo.text);
                setEditing(true);
              }}
            >
              {todo.text}
            </span>
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-white/5 text-slate-500">
              {todo.category}
            </span>
            <span className={clsx("flex items-center gap-0.5 text-xs", config.color.split(" ")[0])}>
              <PIcon size={10} />
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => {
            if (!editing) {
              setEditText(todo.text);
              setEditing(true);
            }
          }}
          className="p-1.5 rounded-lg text-slate-500 hover:text-accent-cyan hover:bg-white/5 transition-colors"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => deleteTodo(todo.id)}
          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-white/5 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

export default function TodoTool() {
  const { todos, filter, setFilter, clearCompleted } = useTodoStore();

  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.completed);
    if (filter === "completed") return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <GlassCard variant="heavy" className="max-w-3xl mx-auto" delay={100}>
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-accent-blue/10">
          <ListTodo size={20} className="text-accent-blue" />
        </div>
        <h3 className="font-display font-semibold text-lg text-white">
          交互式 To-Do 清单
        </h3>
      </div>

      <TodoInput />

      {/* Progress Bar */}
      {totalCount > 0 && (
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              进度 {completedCount}/{totalCount}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-cyan to-accent-purple transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Filters + Clear */}
      {totalCount > 0 && (
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Filter size={14} className="text-slate-500" />
            {(["all", "active", "completed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={clsx(
                  "px-3 py-1 rounded-full text-xs font-medium transition-all",
                  filter === f
                    ? "gradient-btn text-white"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {f === "all" ? "全部" : f === "active" ? "进行中" : "已完成"}
              </button>
            ))}
          </div>
          {completedCount > 0 && (
            <button
              onClick={clearCompleted}
              className="text-xs text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1"
            >
              <X size={12} />
              清除已完成
            </button>
          )}
        </div>
      )}

      {/* Todo List */}
      <div className="mt-3 space-y-1 max-h-80 overflow-y-auto">
        {filteredTodos.length === 0 ? (
          <p className="text-center text-slate-600 py-8 text-sm">
            {totalCount === 0
              ? "还没有任务，在上方添加第一个任务吧"
              : filter === "active"
                ? "所有任务都已完成！"
                : "还没有已完成的任务"}
          </p>
        ) : (
          filteredTodos.map((todo) => (
            <TodoItemView key={todo.id} todo={todo} />
          ))
        )}
      </div>
    </GlassCard>
  );
}