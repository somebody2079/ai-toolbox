import { useAppStore } from "../stores/appStore";
import {
  FileText,
  FileType,
  ImageIcon,
  ListTodo,
  Sparkles,
  ArrowRight,
  Zap,
  Shield,
  Globe,
} from "lucide-react";

const tools = [
  {
    id: "pdf" as const,
    icon: FileText,
    title: "PDF 转换与润色",
    desc: "上传 PDF 提取文本，多风格智能润色，让文档焕然一新",
    color: "from-cyan-500/20 to-cyan-600/5 border-cyan-500/20 hover:border-cyan-400/40",
    iconBg: "bg-cyan-500/10 text-cyan-400",
  },
  {
    id: "markdown" as const,
    icon: FileType,
    title: "Markdown 转 Word",
    desc: "编辑 Markdown 实时预览，一键导出格式完整的 Word 文档",
    color: "from-purple-500/20 to-purple-600/5 border-purple-500/20 hover:border-purple-400/40",
    iconBg: "bg-purple-500/10 text-purple-400",
  },
  {
    id: "image" as const,
    icon: ImageIcon,
    title: "图片压缩工具",
    desc: "支持 PNG/JPG/WebP，可调压缩质量，实时对比预览",
    color: "from-pink-500/20 to-pink-600/5 border-pink-500/20 hover:border-pink-400/40",
    iconBg: "bg-pink-500/10 text-pink-400",
  },
  {
    id: "todo" as const,
    icon: ListTodo,
    title: "To-Do 清单",
    desc: "分类管理、优先级标记、进度追踪，数据本地安全存储",
    color: "from-blue-500/20 to-blue-600/5 border-blue-500/20 hover:border-blue-400/40",
    iconBg: "bg-blue-500/10 text-blue-400",
  },
];

const highlights = [
  { icon: Zap, text: "纯前端运行，无需后端" },
  { icon: Shield, text: "数据本地存储，隐私安全" },
  { icon: Globe, text: "全平台兼容，响应式适配" },
];

export default function HeroPage() {
  const setActivePage = useAppStore((s) => s.setActivePage);

  return (
    <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 md:px-6">
      {/* Hero Section */}
      <div
        className="text-center max-w-3xl mx-auto animate-fade-in-up"
        style={{ animationDelay: "0ms" }}
      >
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-white/10 mb-8 animate-fade-in">
          <Sparkles size={16} className="text-accent-cyan" />
          <span className="text-sm text-slate-300">AI 驱动的网页工具箱</span>
        </div>

        {/* Title */}
        <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
          <span className="gradient-text">AI 网页工具箱</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg md:text-xl text-slate-400 max-w-xl mx-auto mb-10 leading-relaxed">
          集 PDF 处理、文档转换、图片压缩与任务管理于一体，
          <br className="hidden sm:block" />
          一站式的轻量级工作辅助平台
        </p>

        {/* CTA Button */}
        <button
          onClick={() => setActivePage("pdf")}
          className="gradient-btn group inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-base font-semibold text-white shadow-lg shadow-purple-500/20"
        >
          开始使用
          <ArrowRight
            size={20}
            className="transition-transform group-hover:translate-x-1"
          />
        </button>
      </div>

      {/* Feature Cards */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-16 md:mt-20 w-full max-w-5xl"
        style={{ animation: "fadeInUp 0.6s ease-out 0.2s both" }}
      >
        {tools.map((tool, i) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => setActivePage(tool.id)}
              className={`group relative p-5 rounded-2xl bg-gradient-to-b ${tool.color} border backdrop-blur-sm text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-xl`}
              style={{
                animation: `fadeInUp 0.5s ease-out ${0.3 + i * 0.08}s both`,
              }}
            >
              <div className={`w-10 h-10 rounded-xl ${tool.iconBg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <Icon size={20} />
              </div>
              <h3 className="font-display font-semibold text-white text-sm mb-1.5">
                {tool.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {tool.desc}
              </p>
              <div className="mt-3 flex items-center gap-1 text-xs text-slate-500 group-hover:text-accent-cyan transition-colors">
                <span>进入工具</span>
                <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom highlights */}
      <div
        className="flex flex-wrap items-center justify-center gap-6 mt-16 mb-8"
        style={{ animation: "fadeInUp 0.6s ease-out 0.8s both" }}
      >
        {highlights.map((h, i) => {
          const Icon = h.icon;
          return (
            <div
              key={i}
              className="flex items-center gap-2 text-sm text-slate-500"
            >
              <Icon size={16} className="text-slate-600" />
              {h.text}
            </div>
          );
        })}
      </div>
    </div>
  );
}