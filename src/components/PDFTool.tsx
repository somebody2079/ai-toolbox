import { useState, useRef, useCallback } from "react";
import GlassCard from "./GlassCard";
import {
  Upload,
  FileText,
  Copy,
  Check,
  Download,
  Sparkles,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { clsx } from "clsx";

type PolishStyle = "business" | "academic" | "casual" | "creative";

const styles: { value: PolishStyle; label: string; desc: string }[] = [
  { value: "business", label: "商务正式", desc: "专业严谨的商业信函风格" },
  { value: "academic", label: "学术严谨", desc: "规范的学术论文表达" },
  { value: "casual", label: "简洁口语", desc: "轻松自然的日常用语" },
  { value: "creative", label: "创意文学", desc: "富有文采的文学表达" },
];

// Simple text polish simulation based on style
function polishText(text: string, style: PolishStyle): string {
  const lines = text
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => l.trim());

  const stylePrefix: Record<PolishStyle, string> = {
    business: "【商务版】",
    academic: "【学术版】",
    casual: "【口语版】",
    creative: "【文学版】",
  };

  const styleTransform: Record<PolishStyle, (line: string) => string> = {
    business: (l) =>
      l
        .replace(/你/g, "您")
        .replace(/吗$/g, "么")
        .replace(/吧/g, "")
        .replace(/~|～/g, "")
        .replace(/！+/g, "。")
        .replace(/\s+/g, " "),
    academic: (l) =>
      l
        .replace(/我觉得/g, "笔者认为")
        .replace(/很/g, "较为")
        .replace(/很多/g, "诸多")
        .replace(/所以/g, "因此")
        .replace(/但是/g, "然而"),
    casual: (l) =>
      l.replace(/您好/g, "嗨").replace(/。$/g, "～").replace(/！/g, "～"),
    creative: (l) => {
      const embellishments = [
        "宛如晨曦般",
        "仿佛星辰在",
        "犹如诗意地",
        "恰似清风般",
      ];
      if (l.length > 10) {
        return (
          embellishments[Math.floor(Math.random() * embellishments.length)] +
          l
        );
      }
      return l;
    },
  };

  const prefix = stylePrefix[style];
  return lines
    .map((line, i) => `${i === 0 ? prefix + "\n\n" : ""}${styleTransform[style](line)}`)
    .join("\n\n");
}

export default function PDFTool() {
  const [pdfText, setPdfText] = useState("");
  const [polishedText, setPolishedText] = useState("");
  const [style, setStyle] = useState<PolishStyle>("business");
  const [isExtracting, setIsExtracting] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("请上传 PDF 格式的文件");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("文件大小不能超过 50MB");
      return;
    }
    setError("");
    setFileName(file.name);
    setIsExtracting(true);

    try {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.mjs",
        import.meta.url
      ).toString();

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = "";

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items
          .map((item) => {
            if ("str" in item && typeof item.str === "string") {
              return item.str;
            }
            return "";
          })
          .join(" ");
        fullText += pageText + "\n\n";
      }

      setPdfText(fullText.trim());
    } catch {
      setError("PDF 解析失败，请检查文件是否完整");
    } finally {
      setIsExtracting(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handlePolish = useCallback(() => {
    if (!pdfText.trim()) return;
    setIsPolishing(true);
    setTimeout(() => {
      setPolishedText(polishText(pdfText, style));
      setIsPolishing(false);
    }, 800);
  }, [pdfText, style]);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(polishedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [polishedText]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([polishedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName.replace(".pdf", "")}_polished.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [polishedText, fileName]);

  return (
    <GlassCard variant="heavy" className="max-w-3xl mx-auto" delay={100}>
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-accent-cyan/10">
          <FileText size={20} className="text-accent-cyan" />
        </div>
        <h3 className="font-display font-semibold text-lg text-white">
          PDF 转换与文本润色
        </h3>
      </div>

      {/* Upload Zone */}
      {!pdfText && (
        <div
          className={clsx(
            "drop-zone p-10 text-center cursor-pointer transition-all duration-300",
            dragOver && "drag-over"
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileInput}
            className="hidden"
          />
          {isExtracting ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 size={32} className="animate-spin text-accent-cyan" />
              <p className="text-slate-400">正在提取文本...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-accent-cyan/10 flex items-center justify-center">
                <Upload size={26} className="text-accent-cyan" />
              </div>
              <p className="text-slate-300 font-medium">拖拽 PDF 文件到此处</p>
              <p className="text-slate-500 text-sm">或点击选择文件，最大 50MB</p>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-3 flex items-center gap-2 text-red-400 text-sm p-3 rounded-lg bg-red-500/10 border border-red-500/20">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {/* Extracted Text + Polish */}
      {pdfText && (
        <div className="space-y-4 mt-4">
          {/* Style Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-slate-400">润色风格：</span>
            {styles.map((s) => (
              <button
                key={s.value}
                onClick={() => setStyle(s.value)}
                className={clsx(
                  "px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
                  style === s.value
                    ? "gradient-btn text-white"
                    : "text-slate-400 bg-white/5 hover:bg-white/10"
                )}
                title={s.desc}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Original Text Preview */}
          <div>
            <p className="text-xs text-slate-500 mb-2 uppercase tracking-wide">
              提取的原文（{fileName}）
            </p>
            <div className="p-4 rounded-xl bg-black/30 border border-white/5 max-h-48 overflow-y-auto">
              <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                {pdfText.slice(0, 2000)}
                {pdfText.length > 2000 && "..."}
              </p>
            </div>
          </div>

          {/* Polish Button */}
          <button
            onClick={handlePolish}
            disabled={isPolishing}
            className="gradient-btn w-full py-3 rounded-xl font-medium text-white flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isPolishing ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Sparkles size={18} />
            )}
            {isPolishing ? "正在润色..." : "开始智能润色"}
          </button>

          {/* Polished Result */}
          {polishedText && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-slate-500 uppercase tracking-wide">
                  润色结果
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "已复制" : "复制"}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
                  >
                    <Download size={14} />
                    下载
                  </button>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-black/30 border border-white/5 max-h-64 overflow-y-auto">
                <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {polishedText}
                </p>
              </div>
            </div>
          )}

          {/* Reset */}
          <button
            onClick={() => {
              setPdfText("");
              setPolishedText("");
              setFileName("");
              setError("");
            }}
            className="text-sm text-slate-500 hover:text-slate-300 transition-colors"
          >
            重新上传文件
          </button>
        </div>
      )}
    </GlassCard>
  );
}