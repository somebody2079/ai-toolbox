import { useState, useCallback, useRef, useEffect } from "react";
import GlassCard from "./GlassCard";
import {
  Braces,
  Minimize2,
  Maximize2,
  Copy,
  Check,
  AlertCircle,
  Zap,
  Trash2,
  Download,
} from "lucide-react";
import { clsx } from "clsx";

function formatJson(input: string, indent: number): { result: string; error: string | null } {
  try {
    const parsed = JSON.parse(input);
    return { result: JSON.stringify(parsed, null, indent), error: null };
  } catch (e) {
    if (e instanceof SyntaxError) {
      const match = e.message.match(/position (\d+)/);
      const pos = match ? parseInt(match[1]) : -1;
      let hint = e.message;
      if (pos >= 0 && pos < input.length) {
        const start = Math.max(0, pos - 30);
        const end = Math.min(input.length, pos + 30);
        const snippet = input.slice(start, end);
        const markerIdx = pos - start;
        hint = `${e.message}\n近: ...${snippet.slice(0, markerIdx)}►${snippet[markerIdx] || ""}◄${snippet.slice(markerIdx + 1)}...`;
      }
      return { result: "", error: hint };
    }
    return { result: "", error: String(e) };
  }
}

function minifyJson(input: string): { result: string; error: string | null } {
  try {
    const parsed = JSON.parse(input);
    return { result: JSON.stringify(parsed), error: null };
  } catch (e) {
    return { result: "", error: e instanceof Error ? e.message : String(e) };
  }
}

const sampleJson = `{
  "name": "AI Toolbox",
  "version": "1.0.0",
  "features": ["PDF", "Markdown", "Image", "JSON"],
  "stats": { "users": 1024, "rating": 4.8 },
  "active": true
}`;

export default function JsonTool() {
  const [input, setInput] = useState(sampleJson);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [indent, setIndent] = useState(2);
  const [mode, setMode] = useState<"format" | "minify">("format");
  const [copied, setCopied] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const { result, error: err } =
      mode === "format" ? formatJson(input, indent) : minifyJson(input);
    setOutput(result);
    setError(err);
  }, [input, indent, mode]);

  const handleCopy = useCallback(async () => {
    const text = error ? `Error: ${error}` : output;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [output, error]);

  const handleDownload = useCallback(() => {
    const text = error ? `Error: ${error}` : output;
    const blob = new Blob([text], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = mode === "format" ? "formatted.json" : "minified.json";
    a.click();
    URL.revokeObjectURL(url);
  }, [output, error, mode]);

  const handleClear = useCallback(() => {
    setInput("");
    setOutput("");
    setError(null);
  }, []);

  const lineCount = output ? output.split("\n").length : 0;
  const charCount = input.length;

  return (
    <GlassCard variant="heavy" className="max-w-5xl mx-auto" delay={100}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-accent-purple/10">
            <Braces size={20} className="text-accent-purple" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            JSON 格式化与校验
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg bg-white/5 p-0.5">
            <button
              onClick={() => setMode("format")}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                mode === "format"
                  ? "gradient-btn text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              <span className="flex items-center gap-1">
                <Maximize2 size={13} />
                格式化
              </span>
            </button>
            <button
              onClick={() => setMode("minify")}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                mode === "minify"
                  ? "gradient-btn text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              <span className="flex items-center gap-1">
                <Minimize2 size={13} />
                压缩
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-[400px]">
        {/* Input */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-accent-cyan" />
              <span className="text-xs text-slate-500 uppercase tracking-wide">
                输入
              </span>
              <span className="text-xs text-slate-600 font-mono">
                {charCount} 字符
              </span>
            </div>
            <div className="flex items-center gap-1">
              {mode === "format" && (
                <select
                  value={indent}
                  onChange={(e) => setIndent(Number(e.target.value))}
                  className="text-xs bg-white/5 border border-white/10 rounded-md px-2 py-1 text-slate-400"
                >
                  <option value={2}>2 空格</option>
                  <option value={4}>4 空格</option>
                </select>
              )}
              <button
                onClick={handleClear}
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-white/5 transition-colors"
                title="清空"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 w-full p-4 rounded-xl bg-black/40 border border-white/5 text-sm text-slate-200 font-mono resize-none focus:outline-none focus:border-accent-purple/30 transition-colors"
            placeholder='{"key": "value"}'
            spellCheck={false}
          />
        </div>

        {/* Output */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-2 px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 uppercase tracking-wide">
                输出
              </span>
              {!error && output && (
                <span className="text-xs text-slate-600 font-mono">
                  {lineCount} 行
                </span>
              )}
              {error && (
                <span className="text-xs text-red-400 font-mono truncate max-w-[180px]">
                  {error.split("\n")[0]}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {output && (
                <>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-accent-cyan hover:bg-white/5 transition-colors"
                    title="复制"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-accent-cyan hover:bg-white/5 transition-colors"
                    title="下载"
                  >
                    <Download size={14} />
                  </button>
                </>
              )}
            </div>
          </div>
          <div
            ref={outputRef}
            className={clsx(
              "flex-1 p-4 rounded-xl border overflow-y-auto font-mono text-sm",
              error
                ? "bg-red-500/5 border-red-500/20 text-red-400"
                : "bg-black/30 border-white/5 text-slate-200"
            )}
          >
            {!output && !error ? (
              <span className="text-slate-600">等待输入...</span>
            ) : error ? (
              <div className="flex gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <pre className="whitespace-pre-wrap leading-relaxed text-xs">
                  {error}
                </pre>
              </div>
            ) : (
              <pre className="whitespace-pre-wrap leading-relaxed">
                {output}
              </pre>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}