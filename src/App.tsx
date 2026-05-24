import { useAppStore } from "./stores/appStore";
import DynamicBackground from "./components/DynamicBackground";
import GlassNav from "./components/GlassNav";
import HeroPage from "./components/HeroPage";
import PDFTool from "./components/PDFTool";
import MarkdownTool from "./components/MarkdownTool";
import ImageTool from "./components/ImageTool";
import TodoTool from "./components/TodoTool";
import { Github, Cpu } from "lucide-react";

function ToolPanel() {
  const activePage = useAppStore((s) => s.activePage);

  if (activePage === "home") return null;

  return (
    <div className="relative z-10 pt-24 pb-16 px-4 md:px-6 max-w-6xl mx-auto w-full animate-fade-in">
      {activePage === "pdf" && <PDFTool key="pdf" />}
      {activePage === "markdown" && <MarkdownTool key="markdown" />}
      {activePage === "image" && <ImageTool key="image" />}
      {activePage === "todo" && <TodoTool key="todo" />}
    </div>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 pb-8 text-center">
      <div className="flex items-center justify-center gap-6 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <Cpu size={13} />
          AI 网页工具箱
        </span>
        <span>纯前端 · 数据本地存储 · 隐私安全</span>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-slate-500 hover:text-accent-cyan transition-colors"
        >
          <Github size={13} />
          GitHub
        </a>
      </div>
    </footer>
  );
}

export default function App() {
  const activePage = useAppStore((s) => s.activePage);
  const isHome = activePage === "home";

  return (
    <div className="min-h-screen relative">
      <DynamicBackground />
      <GlassNav />
      {isHome ? <HeroPage /> : <ToolPanel />}
      {!isHome && <Footer />}
    </div>
  );
}