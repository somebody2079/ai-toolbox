import { useState, useCallback, useEffect } from "react";
import GlassCard from "./GlassCard";
import { Palette, Copy, Check } from "lucide-react";
import { clsx } from "clsx";

interface ParsedColor {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (!m) return null;
  return { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) };
}

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function parseRgb(input: string): { r: number; g: number; b: number } | null {
  const m = input.match(/rgb\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)/i);
  if (!m) return null;
  const r = parseInt(m[1]), g = parseInt(m[2]), b = parseInt(m[3]);
  if (r > 255 || g > 255 || b > 255) return null;
  return { r, g, b };
}

function parseHsl(input: string): { h: number; s: number; l: number } | null {
  const m = input.match(/hsl\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})%\s*[, ]\s*(\d{1,3})%\s*\)/i);
  if (!m) return null;
  const h = parseInt(m[1]), s = parseInt(m[2]), l = parseInt(m[3]);
  if (h > 360 || s > 100 || l > 100) return null;
  return { h, s, l };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0, g1 = 0, b1 = 0;
  if (h < 60) { r1 = c; g1 = x; }
  else if (h < 120) { r1 = x; g1 = c; }
  else if (h < 180) { g1 = c; b1 = x; }
  else if (h < 240) { g1 = x; b1 = c; }
  else if (h < 300) { r1 = x; b1 = c; }
  else { r1 = c; b1 = x; }
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

function parseColor(input: string): ParsedColor | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const hexMatch = hexToRgb(trimmed);
  if (hexMatch) {
    const { r, g, b } = hexMatch;
    return { hex: rgbToHex(r, g, b), rgb: { r, g, b }, hsl: rgbToHsl(r, g, b) };
  }

  const rgbMatch = parseRgb(trimmed);
  if (rgbMatch) {
    const { r, g, b } = rgbMatch;
    return { hex: rgbToHex(r, g, b), rgb: { r, g, b }, hsl: rgbToHsl(r, g, b) };
  }

  const hslMatch = parseHsl(trimmed);
  if (hslMatch) {
    const { h, s, l } = hslMatch;
    const rgb = hslToRgb(h, s, l);
    return { hex: rgbToHex(rgb.r, rgb.g, rgb.b), rgb, hsl: { h, s, l } };
  }

  return null;
}

function ColorBlock({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [value]);

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
      <div>
        <span className="text-xs text-slate-500">{label}</span>
        <p className="text-sm font-mono text-slate-200 mt-0.5">{value}</p>
      </div>
      <button
        onClick={handleCopy}
        className="p-1.5 rounded-lg text-slate-500 hover:text-accent-cyan hover:bg-white/5 transition-colors"
        title="复制"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </div>
  );
}

const sampleColors = ["#06b6d4", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#ef4444", "#ffffff", "#0a0a0f"];

export default function ColorTool() {
  const [input, setInput] = useState("#8b5cf6");
  const [color, setColor] = useState<ParsedColor | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!input.trim()) { setColor(null); setError(""); return; }
    const parsed = parseColor(input);
    if (parsed) { setColor(parsed); setError(""); }
    else { setColor(null); setError("无法识别的颜色格式，支持 HEX、RGB、HSL"); }
  }, [input]);

  return (
    <GlassCard variant="heavy" className="max-w-2xl mx-auto" delay={100}>
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-accent-blue/10">
          <Palette size={20} className="text-accent-blue" />
        </div>
        <h3 className="font-display font-semibold text-lg text-white">颜色转换器</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs text-slate-500 mb-1.5 block">输入颜色值</label>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="#8b5cf6 / rgb(139,92,246) / hsl(270,75%,67%)"
              className="flex-1 px-4 py-2.5 rounded-xl bg-black/40 border border-white/5 text-sm text-slate-200 font-mono focus:outline-none focus:border-accent-blue/30 transition-colors"
              spellCheck={false}
            />
            <div
              className="w-10 h-10 rounded-xl border border-white/10 shrink-0"
              style={{
                background: color
                  ? color.hex
                  : "linear-gradient(135deg, #333 0%, #111 100%)",
              }}
            />
          </div>
          {error && (
            <p className="text-xs text-red-400 mt-1.5">{error}</p>
          )}
        </div>

        {color && (
          <>
            <div className="w-full h-20 rounded-xl border border-white/5"
              style={{ background: color.hex }}
            />

            <ColorBlock label="HEX" value={color.hex.toUpperCase()} />
            <ColorBlock
              label="RGB"
              value={`rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`}
            />
            <ColorBlock
              label="HSL"
              value={`hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)`}
            />

            <div>
              <p className="text-xs text-slate-500 mb-2">预设颜色</p>
              <div className="flex flex-wrap gap-2">
                {sampleColors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setInput(c)}
                    className={clsx(
                      "w-8 h-8 rounded-lg border transition-transform hover:scale-110",
                      input.toLowerCase() === c.toLowerCase()
                        ? "border-white ring-2 ring-accent-cyan/50"
                        : "border-white/10"
                    )}
                    style={{ background: c }}
                    title={c}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </GlassCard>
  );
}