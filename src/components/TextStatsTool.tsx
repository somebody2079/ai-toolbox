import { useState, useCallback } from "react";
import GlassCard from "./GlassCard";
import {
  BarChart3,
  Type,
  Hash,
  Clock,
  Copy,
  Check,
  Trash2,
  Gauge,
  AlignLeft,
  Search,
  FileText,
} from "lucide-react";

interface Stats {
  chars: number;
  charsNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeMin: number;
  readingTimeSec: number;
  chineseChars: number;
  englishWords: number;
  digits: number;
  punctuation: number;
  topWords: { word: string; count: number }[];
  topChinese: { word: string; count: number }[];
}

function analyzeText(text: string): Stats {
  const trimmed = text.trim();
  const chars = trimmed.length;
  const charsNoSpaces = trimmed.replace(/\s/g, "").length;
  const lines = trimmed ? trimmed.split("\n").filter((l) => l.trim()).length : 0;

  if (!trimmed) {
    return {
      chars: 0, charsNoSpaces: 0, words: 0, sentences: 0,
      paragraphs: 0, lines: 0, readingTimeMin: 0, readingTimeSec: 0,
      chineseChars: 0, englishWords: 0, digits: 0, punctuation: 0,
      topWords: [], topChinese: [],
    };
  }

  const sentences = (trimmed.match(/[。！？.!?\n]+/g) || []).length || 1;
  const paragraphs = trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length || 1;

  const chineseChars = (trimmed.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  const englishWords = (trimmed.match(/[a-zA-Z]+/g) || []).length;
  const words = chineseChars + englishWords;
  const digits = (trimmed.match(/\d/g) || []).length;
  const punctuation = (trimmed.match(/[，。！？、；：""''《》（）—….,!?;:'"()-]/g) || []).length;

  const wpm = 300;
  const totalMinutes = words / wpm;
  const readingTimeMin = Math.floor(totalMinutes);
  const readingTimeSec = Math.round((totalMinutes - readingTimeMin) * 60);

  const enWordMap = new Map<string, number>();
  const enWordMatches = trimmed.toLowerCase().match(/[a-z]+/g) || [];
  for (const w of enWordMatches) {
    if (w.length <= 2) continue;
    enWordMap.set(w, (enWordMap.get(w) || 0) + 1);
  }
  const topWords = [...enWordMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  const cnWordMap = new Map<string, number>();
  const cnMatches = trimmed.match(/[\u4e00-\u9fff]{2,4}/g) || [];
  for (const w of cnMatches) {
    cnWordMap.set(w, (cnWordMap.get(w) || 0) + 1);
  }
  const topChinese = [...cnWordMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word, count]) => ({ word, count }));

  return {
    chars, charsNoSpaces, words, sentences, paragraphs, lines,
    readingTimeMin, readingTimeSec, chineseChars, englishWords,
    digits, punctuation, topWords, topChinese,
  };
}

function StatItem({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={18} className="text-white/80" />
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm font-semibold text-slate-200 font-mono">{value}</p>
      </div>
    </div>
  );
}

export default function TextStatsTool() {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const stats = analyzeText(text);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);

  return (
    <GlassCard variant="heavy" className="max-w-3xl mx-auto" delay={100}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-accent-pink/10">
            <BarChart3 size={20} className="text-accent-pink" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            文本统计与分析
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            disabled={!text}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-white/5 hover:bg-white/10 text-slate-300 transition-colors disabled:opacity-40"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "已复制" : "复制"}
          </button>
          <button
            onClick={() => setText("")}
            disabled={!text}
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-white/5 transition-colors disabled:opacity-40"
            title="清空"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="在此粘贴或输入文本，实时查看统计数据..."
        className="w-full h-36 p-4 rounded-xl bg-black/40 border border-white/5 text-sm text-slate-200 placeholder-slate-500 resize-none focus:outline-none focus:border-accent-pink/30 transition-colors"
        spellCheck={false}
      />

      {text.trim() && (
        <>
          {/* Core Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <StatItem icon={Type} label="总字符数" value={stats.chars} color="bg-accent-cyan/20" />
            <StatItem icon={AlignLeft} label="字符(无空格)" value={stats.charsNoSpaces} color="bg-accent-purple/20" />
            <StatItem icon={Hash} label="词数" value={stats.words} color="bg-accent-pink/20" />
            <StatItem
              icon={Gauge}
              label="句子数"
              value={stats.sentences}
              color="bg-accent-blue/20"
            />
          </div>

          {/* Extended Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            <StatItem icon={FileText} label="段落数" value={stats.paragraphs} color="bg-cyan-500/15" />
            <StatItem icon={AlignLeft} label="行数" value={stats.lines} color="bg-purple-500/15" />
            <StatItem
              icon={Clock}
              label="阅读时间"
              value={
                stats.readingTimeMin > 0
                  ? `${stats.readingTimeMin}分${stats.readingTimeSec}秒`
                  : `${stats.readingTimeSec}秒`
              }
              color="bg-pink-500/15"
            />
            <StatItem icon={Search} label="数字" value={stats.digits} color="bg-blue-500/15" />
          </div>

          {/* Detail Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-center">
              <p className="text-xs text-slate-500">中文字符</p>
              <p className="text-lg font-bold font-mono text-accent-cyan mt-0.5">
                {stats.chineseChars}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-center">
              <p className="text-xs text-slate-500">英文单词</p>
              <p className="text-lg font-bold font-mono text-accent-purple mt-0.5">
                {stats.englishWords}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-center">
              <p className="text-xs text-slate-500">标点符号</p>
              <p className="text-lg font-bold font-mono text-accent-pink mt-0.5">
                {stats.punctuation}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 text-center">
              <p className="text-xs text-slate-500">阅读速度</p>
              <p className="text-lg font-bold font-mono text-accent-blue mt-0.5">
                300词/分
              </p>
            </div>
          </div>

          {/* Keywords */}
          {(stats.topWords.length > 0 || stats.topChinese.length > 0) && (
            <div className="mt-4 p-4 rounded-xl bg-white/[0.03] border border-white/5">
              <p className="text-xs text-slate-500 mb-2 uppercase tracking-wide flex items-center gap-1">
                <Search size={12} />
                高频词汇
              </p>
              <div className="flex flex-wrap gap-2">
                {stats.topChinese.map(({ word, count }) => (
                  <span
                    key={`cn-${word}`}
                    className="px-2.5 py-1 rounded-full text-xs bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/20"
                  >
                    {word} <span className="opacity-60">×{count}</span>
                  </span>
                ))}
                {stats.topWords.map(({ word, count }) => (
                  <span
                    key={`en-${word}`}
                    className="px-2.5 py-1 rounded-full text-xs bg-accent-purple/10 text-accent-purple border border-accent-purple/20"
                  >
                    {word} <span className="opacity-60">×{count}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </GlassCard>
  );
}