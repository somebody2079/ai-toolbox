import { useState, useCallback, useMemo } from "react";
import GlassCard from "./GlassCard";
import { Key, Copy, Check, RefreshCw, Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import { clsx } from "clsx";

const CHARSETS = {
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lower: "abcdefghijklmnopqrstuvwxyz",
  number: "0123456789",
  symbol: "!@#$%^&*()_+-=[]{}|;:,.<>?",
};

function generatePassword(length: number, sets: (keyof typeof CHARSETS)[]): string {
  const pool = sets.map((s) => CHARSETS[s]).join("");
  if (!pool) return "";
  const array = new Uint32Array(length);
  crypto.getRandomValues(array);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += pool[array[i] % pool.length];
  }
  return result;
}

function getStrength(password: string): { level: "weak" | "medium" | "strong"; score: number } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 3) return { level: "weak", score };
  if (score <= 5) return { level: "medium", score };
  return { level: "strong", score };
}

const strengthConfig = {
  weak: { color: "text-red-400", bg: "bg-red-500/20", icon: ShieldAlert, label: "弱" },
  medium: { color: "text-yellow-400", bg: "bg-yellow-500/20", icon: Shield, label: "中" },
  strong: { color: "text-green-400", bg: "bg-green-500/20", icon: ShieldCheck, label: "强" },
};

export default function PasswordTool() {
  const [length, setLength] = useState(16);
  const [sets, setSets] = useState<Set<keyof typeof CHARSETS>>(
    new Set(["upper", "lower", "number", "symbol"])
  );
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const toggleSet = (key: keyof typeof CHARSETS) => {
    const next = new Set(sets);
    if (next.has(key) && next.size === 1) return;
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setSets(next);
    setPassword("");
  };

  const handleGenerate = useCallback(() => {
    const pwd = generatePassword(length, [...sets]);
    setPassword(pwd);
  }, [length, sets]);

  const handleCopy = useCallback(async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [password]);

  const strength = useMemo(() => getStrength(password), [password]);
  const StrengthIcon = strengthConfig[strength.level].icon;

  return (
    <GlassCard variant="heavy" className="max-w-md mx-auto" delay={100}>
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 rounded-lg bg-accent-cyan/10">
          <Key size={20} className="text-accent-cyan" />
        </div>
        <h3 className="font-display font-semibold text-lg text-white">密码生成器</h3>
      </div>

      <div className="space-y-4">
        {/* Password Display */}
        <div className="relative">
          <div className="p-4 rounded-xl bg-black/40 border border-white/5 font-mono text-sm text-slate-200 break-all min-h-[52px] flex items-center">
            {password || (
              <span className="text-slate-600">点击生成按钮...</span>
            )}
          </div>
          <div className="absolute top-2 right-2 flex items-center gap-1">
            {password && (
              <button
                onClick={handleCopy}
                className="p-1.5 rounded-lg text-slate-400 hover:text-accent-cyan hover:bg-white/5 transition-colors"
                title="复制"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            )}
          </div>
        </div>

        {/* Strength Indicator */}
        {password && (
          <div className="flex items-center gap-2">
            <StrengthIcon size={16} className={strengthConfig[strength.level].color} />
            <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className={clsx(
                  "h-full rounded-full transition-all duration-300",
                  strength.level === "weak" && "w-1/3 bg-red-500",
                  strength.level === "medium" && "w-2/3 bg-yellow-500",
                  strength.level === "strong" && "w-full bg-green-500"
                )}
              />
            </div>
            <span className={clsx("text-xs", strengthConfig[strength.level].color)}>
              {strengthConfig[strength.level].label}
            </span>
          </div>
        )}

        {/* Length Slider */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-slate-500">长度</span>
            <span className="text-xs font-mono text-accent-cyan">{length}</span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={length}
            onChange={(e) => { setLength(Number(e.target.value)); setPassword(""); }}
          />
        </div>

        {/* Character Sets */}
        <div>
          <span className="text-xs text-slate-500 block mb-2">字符集</span>
          <div className="flex flex-wrap gap-2">
            {([
              { key: "upper", label: "A-Z" },
              { key: "lower", label: "a-z" },
              { key: "number", label: "0-9" },
              { key: "symbol", label: "!@#$" },
            ] as const).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => toggleSet(key)}
                className={clsx(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                  sets.has(key)
                    ? "gradient-btn text-white"
                    : "bg-white/5 text-slate-500 hover:bg-white/10"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          className="gradient-btn w-full py-3 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2"
        >
          <RefreshCw size={16} />
          生成密码
        </button>
      </div>
    </GlassCard>
  );
}