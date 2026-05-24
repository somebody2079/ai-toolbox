import { useAppStore } from "../stores/appStore";
import {
  FileText,
  FileType,
  ImageIcon,
  ListTodo,
  Sparkles,
  Home,
} from "lucide-react";
import { clsx } from "clsx";

const tabs = [
  { id: "pdf" as const, label: "PDF 润色", icon: FileText },
  { id: "markdown" as const, label: "MD 转 Word", icon: FileType },
  { id: "image" as const, label: "图片压缩", icon: ImageIcon },
  { id: "todo" as const, label: "To-Do", icon: ListTodo },
];

export default function GlassNav() {
  const { activePage, setActivePage } = useAppStore();
  const isHome = activePage === "home";

  return (
    <nav
      className={clsx(
        "fixed top-0 left-0 right-0 z-50 glass-heavy mx-4 mt-3 md:mx-6 md:mt-4 px-4 py-3 flex items-center transition-all duration-500",
        isHome
          ? "justify-center"
          : "justify-between flex-wrap gap-3"
      )}
    >
      {/* Logo */}
      <button
        onClick={() => setActivePage("home")}
        className="flex items-center gap-2 shrink-0 hover:opacity-80 transition-opacity"
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-cyan to-accent-purple flex items-center justify-center">
          <Sparkles size={18} className="text-white" />
        </div>
        <span className="font-display font-bold text-lg gradient-text">
          AI 工具箱
        </span>
      </button>

      {/* Tool tabs - only show when not on home */}
      {!isHome && (
        <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none flex-nowrap">
          <button
            onClick={() => setActivePage("home")}
            className={clsx(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-300 whitespace-nowrap",
              "text-slate-400 hover:text-white hover:bg-white/5"
            )}
          >
            <Home size={16} />
            <span className="hidden sm:inline">首页</span>
          </button>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              className={clsx(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-300 whitespace-nowrap",
                activePage === id
                  ? "gradient-btn text-white shadow-lg"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon size={16} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}