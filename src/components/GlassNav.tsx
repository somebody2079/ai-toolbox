import { useAppStore } from "../stores/appStore";
import {
  FileType,
  ImageIcon,
  ListTodo,
  Home,
  Braces,
  BarChart3,
  Binary,
  Palette,
  Key,
  Trophy,
} from "lucide-react";
import { clsx } from "clsx";

const tabs = [
  { id: "markdown" as const, label: "MD 转 Word", icon: FileType },
  { id: "image" as const, label: "图片压缩", icon: ImageIcon },
  { id: "json" as const, label: "JSON", icon: Braces },
  { id: "base64" as const, label: "Base64", icon: Binary },
  { id: "password" as const, label: "密码", icon: Key },
  { id: "color" as const, label: "颜色", icon: Palette },
  { id: "tournament" as const, label: "赛程", icon: Trophy },
  { id: "textstats" as const, label: "统计", icon: BarChart3 },
  { id: "todo" as const, label: "To-Do", icon: ListTodo },
];

export default function GlassNav() {
  const { activePage, setActivePage } = useAppStore();
  const isHome = activePage === "home";

  return (
    <nav
      className={clsx(
        "fixed top-0 left-0 right-0 z-50 glass mx-4 mt-3 md:mx-6 md:mt-4 px-4 py-2.5 flex items-center transition-all duration-300",
        isHome
          ? "justify-center"
          : "justify-between flex-wrap gap-2"
      )}
    >
      <button
        onClick={() => setActivePage("home")}
        className="flex items-center gap-2 shrink-0 hover:opacity-80 transition-opacity"
      >
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-cyan to-accent-purple flex items-center justify-center">
          <div className="w-3 h-3 rounded-sm bg-white/90" />
        </div>
        <span className="font-display font-bold text-sm text-white">
          AI 工具箱
        </span>
      </button>

      {!isHome && (
        <div className="flex items-center gap-0.5 overflow-x-auto scrollbar-none flex-nowrap">
          <button
            onClick={() => setActivePage("home")}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-slate-400 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            <Home size={14} />
            <span className="hidden sm:inline">首页</span>
          </button>
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActivePage(id)}
              className={clsx(
                "flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 whitespace-nowrap",
                activePage === id
                  ? "gradient-btn text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}