import { useAppStore } from "../stores/appStore";
import {
  FileType,
  ImageIcon,
  ListTodo,
  ArrowRight,
  Zap,
  Shield,
  Globe,
  Braces,
  BarChart3,
  Binary,
  Palette,
  Key,
  Trophy,
} from "lucide-react";

const tools = [
  {
    id: "markdown" as const,
    icon: FileType,
    title: "Markdown 转 Word",
    desc: "编辑 Markdown 实时预览，一键导出格式完整的 Word 文档",
  },
  {
    id: "image" as const,
    icon: ImageIcon,
    title: "图片压缩工具",
    desc: "支持 PNG / JPG / WebP，可调质量，实时对比预览",
  },
  {
    id: "json" as const,
    icon: Braces,
    title: "JSON 格式化",
    desc: "格式化、校验、压缩，错误精确定位",
  },
  {
    id: "password" as const,
    icon: Key,
    title: "密码生成器",
    desc: "高强度随机密码生成，可调长度与字符集，强度可视化",
  },
  {
    id: "base64" as const,
    icon: Binary,
    title: "Base64 编解码",
    desc: "文本与 Base64 互转，一键复制结果",
  },
  {
    id: "color" as const,
    icon: Palette,
    title: "颜色转换器",
    desc: "HEX / RGB / HSL 实时互转，可视化预览",
  },
  {
    id: "tournament" as const,
    icon: Trophy,
    title: "比赛日程",
    desc: "赛程管理、比分记录、倒计时提醒、战队胜率统计",
  },
  {
    id: "textstats" as const,
    icon: BarChart3,
    title: "文本统计分析",
    desc: "字数、词频、阅读时间，中英文双语支持",
  },
  {
    id: "todo" as const,
    icon: ListTodo,
    title: "To-Do 清单",
    desc: "分类管理、优先级标记、进度追踪，本地存储",
  },
];

const highlights = [
  { icon: Zap, text: "纯前端，无需后端" },
  { icon: Shield, text: "数据本地存储" },
  { icon: Globe, text: "全平台适配" },
];

export default function HeroPage() {
  const setActivePage = useAppStore((s) => s.setActivePage);

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 md:px-6 pt-24">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-4">
          <span className="gradient-text">AI 网页工具箱</span>
        </h1>
        <p className="text-base md:text-lg text-slate-400 max-w-lg mx-auto mb-10 leading-relaxed">
          集文档转换、图片压缩、编解码与任务管理于一体，轻量级工作辅助平台
        </p>
        <button
          onClick={() => setActivePage("markdown")}
          className="gradient-btn group inline-flex items-center gap-2 px-8 py-3 rounded-full text-sm font-semibold text-white"
        >
          开始使用
          <ArrowRight
            size={18}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-16 md:mt-20 w-full max-w-4xl">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => setActivePage(tool.id)}
              className="group p-4 rounded-xl glass transition-all duration-200 hover:-translate-y-0.5 hover:border-white/15 text-left"
            >
              <div className="w-9 h-9 rounded-lg bg-white/[0.06] flex items-center justify-center mb-2.5">
                <Icon size={18} className="text-slate-300" />
              </div>
              <h3 className="font-display font-semibold text-white text-sm mb-1">
                {tool.title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {tool.desc}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 mt-12 mb-6">
        {highlights.map((h, i) => {
          const Icon = h.icon;
          return (
            <div
              key={i}
              className="flex items-center gap-2 text-xs text-slate-600"
            >
              <Icon size={14} />
              {h.text}
            </div>
          );
        })}
      </div>
    </div>
  );
}