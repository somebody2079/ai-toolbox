import { useState, useCallback, useMemo } from "react";
import GlassCard from "./GlassCard";
import {
  FileType,
  Download,
  Eye,
  Code2,
  Loader2,
  Copy,
  Check,
} from "lucide-react";
import { marked } from "marked";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
} from "docx";

const defaultMd = `# 欢迎使用 Markdown 转 Word 工具

## 功能特点

- **实时预览**：左侧编写，右侧即时渲染
- **格式保留**：标题、列表、加粗、斜体等完整保留
- **一键导出**：点击按钮即可下载 Word 文档

## 代码示例

\`\`\`javascript
function hello() {
  console.log("Hello, AI Toolbox!");
}
\`\`\`

> 这是一个引用块示例

1. 第一项
2. 第二项
3. 第三项
`;

function parseMarkdownToDocxChildren(md: string) {
  const lines = md.split("\n");
  const children: Paragraph[] = [];

  for (const line of lines) {
    if (!line.trim()) {
      children.push(new Paragraph({ spacing: { after: 100 } }));
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,6})\s+(.+)/);
    if (headingMatch) {
      const level = Math.min(headingMatch[1].length, 6) as 1 | 2 | 3 | 4 | 5;
      children.push(
        new Paragraph({
          heading: HeadingLevel[`HEADING_${level}` as keyof typeof HeadingLevel],
          children: [
            new TextRun({
              text: headingMatch[2],
              bold: true,
              size: level === 1 ? 36 : level === 2 ? 28 : 24,
            }),
          ],
          spacing: { before: 200, after: 100 },
        })
      );
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: line.slice(2),
              italics: true,
              color: "666666",
            }),
          ],
          indent: { left: 720 },
          spacing: { after: 60 },
        })
      );
      continue;
    }

    // Code block (simplified - skip fences)
    if (line.startsWith("```")) continue;

    // Ordered list
    const olMatch = line.match(/^(\d+)\.\s+(.+)/);
    if (olMatch) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `${olMatch[1]}. ${olMatch[2]}` })],
          indent: { left: 720 },
          spacing: { after: 40 },
        })
      );
      continue;
    }

    // Unordered list
    const ulMatch = line.match(/^[-*+]\s+(.+)/);
    if (ulMatch) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `• ${ulMatch[1]}` })],
          indent: { left: 720 },
          spacing: { after: 40 },
        })
      );
      continue;
    }

    // Bold
    const boldRegex = /\*\*(.+?)\*\*/g;
    // Italic
    const italicRegex = /\*(.+?)\*/g;
    // Inline code
    const codeRegex = /`(.+?)`/g;

    const runs: TextRun[] = [];
    let remaining = line;
    let lastEnd = 0;

    const allMatches: { start: number; end: number; type: "bold" | "italic" | "code"; text: string }[] = [];

    for (const match of line.matchAll(/\*\*(.+?)\*\*/g)) {
      allMatches.push({ start: match.index!, end: match.index! + match[0].length, type: "bold", text: match[1] });
    }
    for (const match of line.matchAll(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g)) {
      allMatches.push({ start: match.index!, end: match.index! + match[0].length, type: "italic", text: match[1] });
    }
    for (const match of line.matchAll(/`(.+?)`/g)) {
      allMatches.push({ start: match.index!, end: match.index! + match[0].length, type: "code", text: match[1] });
    }

    allMatches.sort((a, b) => a.start - b.start);

    let pos = 0;
    for (const m of allMatches) {
      if (m.start < pos) continue;
      if (pos < m.start) {
        runs.push(new TextRun({ text: line.slice(pos, m.start) }));
      }
      if (m.type === "bold") {
        runs.push(new TextRun({ text: m.text, bold: true }));
      } else if (m.type === "italic") {
        runs.push(new TextRun({ text: m.text, italics: true }));
      } else if (m.type === "code") {
        runs.push(new TextRun({ text: m.text, font: "Courier New", color: "d63384" }));
      }
      pos = m.end;
    }
    if (pos < line.length) {
      runs.push(new TextRun({ text: line.slice(pos) }));
    }

    children.push(
      new Paragraph({
        children: runs.length > 0 ? runs : [new TextRun({ text: line })],
        spacing: { after: 60 },
      })
    );
  }

  return children;
}

export default function MarkdownTool() {
  const [markdown, setMarkdown] = useState(defaultMd);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const renderedHtml = useMemo(() => {
    try {
      return marked.parse(markdown, { breaks: true }) as string;
    } catch {
      return "<p style='color: #f87171'>Markdown 解析错误</p>";
    }
  }, [markdown]);

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      const children = parseMarkdownToDocxChildren(markdown);
      const doc = new Document({
        sections: [{ properties: {}, children }],
      });
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "converted.docx";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setIsExporting(false);
    }
  }, [markdown]);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [markdown]);

  return (
    <GlassCard variant="heavy" className="max-w-5xl mx-auto" delay={100}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-accent-purple/10">
            <FileType size={20} className="text-accent-purple" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            Markdown 转 Word
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "已复制" : "复制 MD"}
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting || !markdown.trim()}
            className="gradient-btn flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white disabled:opacity-60"
          >
            {isExporting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            {isExporting ? "导出中..." : "导出 Word"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-[400px]">
        {/* Editor */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-2 px-1">
            <Code2 size={14} className="text-slate-500" />
            <span className="text-xs text-slate-500 uppercase tracking-wide">
              编辑
            </span>
          </div>
          <textarea
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
            className="flex-1 w-full p-4 rounded-xl bg-black/40 border border-white/5 text-sm text-slate-200 font-mono resize-none focus:outline-none focus:border-accent-purple/30 transition-colors"
            placeholder="在此编写 Markdown..."
            spellCheck={false}
          />
        </div>

        {/* Preview */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-2 px-1">
            <Eye size={14} className="text-slate-500" />
            <span className="text-xs text-slate-500 uppercase tracking-wide">
              预览
            </span>
          </div>
          <div
            className="flex-1 p-4 rounded-xl bg-black/30 border border-white/5 overflow-y-auto prose prose-invert prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />
        </div>
      </div>
    </GlassCard>
  );
}