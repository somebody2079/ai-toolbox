import { useState, useCallback } from "react";
import GlassCard from "./GlassCard";
import { Binary, Copy, Check, ArrowLeftRight, Trash2 } from "lucide-react";
import { clsx } from "clsx";

function encode(text: string): string {
  try {
    const bytes = new TextEncoder().encode(text);
    const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join("");
    return btoa(bin);
  } catch {
    return "";
  }
}

function decode(encoded: string): string {
  try {
    const bin = atob(encoded);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}

export default function Base64Tool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const handleProcess = useCallback(() => {
    if (!input.trim()) return;
    setError("");
    const result = mode === "encode" ? encode(input) : decode(input);
    if (!result && input.trim()) {
      setError(mode === "decode" ? "Base64 解码失败，请检查输入格式" : "编码失败");
      setOutput("");
      return;
    }
    setOutput(result);
  }, [input, mode]);

  const handleCopy = useCallback(async () => {
    const text = output || input;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [output, input]);

  const handleClear = useCallback(() => {
    setInput("");
    setOutput("");
    setError("");
  }, []);

  const handleSwap = useCallback(() => {
    setMode(mode === "encode" ? "decode" : "encode");
    setInput(output);
    setOutput("");
    setError("");
  }, [mode, output]);

  return (
    <GlassCard variant="heavy" className="max-w-3xl mx-auto" delay={100}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-accent-cyan/10">
            <Binary size={20} className="text-accent-cyan" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            Base64 编解码
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg bg-white/5 p-0.5">
            <button
              onClick={() => { setMode("encode"); setError(""); }}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                mode === "encode"
                  ? "gradient-btn text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              编码
            </button>
            <button
              onClick={() => { setMode("decode"); setError(""); }}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                mode === "decode"
                  ? "gradient-btn text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              解码
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-xs text-slate-500 mb-1.5 block">
            {mode === "encode" ? "原始文本" : "Base64 字符串"}
          </label>
          <textarea
            value={input}
            onChange={(e) => { setInput(e.target.value); setOutput(""); setError(""); }}
            placeholder={mode === "encode" ? "输入要编码的文本..." : "输入 Base64 字符串..."}
            className="w-full h-28 p-4 rounded-xl bg-black/40 border border-white/5 text-sm text-slate-200 font-mono resize-none focus:outline-none focus:border-accent-cyan/30 transition-colors"
            spellCheck={false}
          />
        </div>

        <div className="flex items-center gap-2 justify-center">
          <button
            onClick={handleProcess}
            disabled={!input.trim()}
            className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-medium text-white disabled:opacity-40 transition-all"
          >
            {mode === "encode" ? "编码" : "解码"}
          </button>
          {output && (
            <button
              onClick={handleSwap}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 transition-colors"
              title="交换输入输出"
            >
              <ArrowLeftRight size={18} />
            </button>
          )}
          <button
            onClick={handleClear}
            disabled={!input && !output}
            className="p-2.5 rounded-xl text-slate-500 hover:text-red-400 hover:bg-white/5 transition-colors disabled:opacity-30"
            title="清空"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        {output && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs text-slate-500">
                {mode === "encode" ? "编码结果" : "解码结果"}
              </label>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "已复制" : "复制"}
              </button>
            </div>
            <div className="p-4 rounded-xl bg-black/30 border border-accent-cyan/10 max-h-48 overflow-y-auto">
              <p className="text-sm text-slate-200 font-mono whitespace-pre-wrap break-all">
                {output}
              </p>
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}