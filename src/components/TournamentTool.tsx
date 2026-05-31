import { useState, useCallback, useEffect } from "react";
import GlassCard from "./GlassCard";
import { useTournamentStore, type TournamentMatch } from "../stores/tournamentStore";
import {
  Trophy,
  Plus,
  X,
  Clock,
  Calendar,
  Swords,
  Check,
} from "lucide-react";
import { clsx } from "clsx";

const STAGES = ["小组赛", "四分之一决赛", "半决赛", "季军赛", "总决赛"];

function getTimeRemaining(match: TournamentMatch): string {
  if (match.scoreA !== null && match.scoreB !== null) return "已结束";
  const target = new Date(`${match.date}T${match.time}:00`);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return "进行中";
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days > 0) return `${days}天${hours}小时后`;
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `${hours}小时${mins}分后`;
  return `${mins}分钟后`;
}

function AddMatchForm({ onClose }: { onClose: () => void }) {
  const addMatch = useTournamentStore((s) => s.addMatch);
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [time, setTime] = useState("15:00");
  const [stage, setStage] = useState(STAGES[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamA.trim() || !teamB.trim()) return;
    addMatch({ teamA: teamA.trim(), teamB: teamB.trim(), date, time, stage, scoreA: null, scoreB: null });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-3 mb-4">
      <div className="grid grid-cols-2 gap-3">
        <input
          value={teamA}
          onChange={(e) => setTeamA(e.target.value)}
          placeholder="队伍 A"
          className="px-3 py-2 rounded-lg bg-black/40 border border-white/5 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/30"
          required
        />
        <input
          value={teamB}
          onChange={(e) => setTeamB(e.target.value)}
          placeholder="队伍 B"
          className="px-3 py-2 rounded-lg bg-black/40 border border-white/5 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/30"
          required
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-2 rounded-lg bg-black/40 border border-white/5 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/30"
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="px-3 py-2 rounded-lg bg-black/40 border border-white/5 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/30"
        />
        <select
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          className="px-3 py-2 rounded-lg bg-black/40 border border-white/5 text-sm text-slate-200 focus:outline-none focus:border-accent-cyan/30"
        >
          {STAGES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="gradient-btn w-full py-2 rounded-lg text-sm font-medium text-white"
      >
        添加赛程
      </button>
    </form>
  );
}

function ScoreEditor({ match }: { match: TournamentMatch }) {
  const updateScore = useTournamentStore((s) => s.updateScore);
  const [scoreA, setScoreA] = useState(match.scoreA?.toString() ?? "");
  const [scoreB, setScoreB] = useState(match.scoreB?.toString() ?? "");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setScoreA(match.scoreA?.toString() ?? "");
    setScoreB(match.scoreB?.toString() ?? "");
  }, [match.scoreA, match.scoreB]);

  const handleSave = () => {
    const a = scoreA === "" ? null : parseInt(scoreA);
    const b = scoreB === "" ? null : parseInt(scoreB);
    if (a !== null && isNaN(a)) return;
    if (b !== null && isNaN(b)) return;
    updateScore(match.id, a, b);
    setEditing(false);
  };

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="text-xs text-slate-500 hover:text-accent-cyan transition-colors"
      >
        {match.scoreA !== null && match.scoreB !== null
          ? `${match.scoreA} : ${match.scoreB}`
          : "录入比分"}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <input
        value={scoreA}
        onChange={(e) => setScoreA(e.target.value)}
        className="w-10 px-2 py-1 rounded-md bg-black/40 border border-white/5 text-sm text-center text-slate-200 focus:outline-none focus:border-accent-cyan/30"
        placeholder="-"
        autoFocus
      />
      <span className="text-xs text-slate-500">:</span>
      <input
        value={scoreB}
        onChange={(e) => setScoreB(e.target.value)}
        className="w-10 px-2 py-1 rounded-md bg-black/40 border border-white/5 text-sm text-center text-slate-200 focus:outline-none focus:border-accent-cyan/30"
        placeholder="-"
      />
      <button
        onClick={handleSave}
        className="p-1 rounded-md text-accent-cyan hover:bg-white/5 transition-colors"
      >
        <Check size={14} />
      </button>
    </div>
  );
}

function MatchCard({ match }: { match: TournamentMatch }) {
  const removeMatch = useTournamentStore((s) => s.removeMatch);
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining(match));

  useEffect(() => {
    if (match.scoreA !== null && match.scoreB !== null) return;
    const timer = setInterval(() => setTimeLeft(getTimeRemaining(match)), 10000);
    return () => clearInterval(timer);
  }, [match]);

  const isDone = match.scoreA !== null && match.scoreB !== null;
  const isDraw = isDone && match.scoreA === match.scoreB;

  return (
    <div className={clsx(
      "p-4 rounded-xl glass border-white/5 transition-all",
      match.winner && "border-l-2 border-l-yellow-500/50"
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          {/* Stage badge */}
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-accent-cyan/10 text-accent-cyan">
              {match.stage}
            </span>
            <span className="text-[10px] text-slate-600 flex items-center gap-1">
              <Calendar size={11} />
              {match.date}
            </span>
            <span className="text-[10px] text-slate-600 flex items-center gap-1">
              <Clock size={11} />
              {match.time}
            </span>
          </div>

          {/* Teams */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Swords size={14} className="text-slate-600 shrink-0" />
              <span className={clsx(
                "text-sm font-medium",
                match.winner === "A" ? "text-yellow-400" : "text-slate-200"
              )}>
                {match.teamA}
                {match.winner === "A" && (
                  <Trophy size={12} className="inline ml-1.5 text-yellow-500" />
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Swords size={14} className="text-slate-600 shrink-0" />
              <span className={clsx(
                "text-sm font-medium",
                match.winner === "B" ? "text-yellow-400" : "text-slate-200"
              )}>
                {match.teamB}
                {match.winner === "B" && (
                  <Trophy size={12} className="inline ml-1.5 text-yellow-500" />
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0 ml-3">
          <button
            onClick={() => removeMatch(match.id)}
            className="p-1 rounded-lg text-slate-600 hover:text-red-400 hover:bg-white/5 transition-colors"
            title="删除"
          >
            <X size={14} />
          </button>
          <ScoreEditor match={match} />
        </div>
      </div>

      {/* Status */}
      <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
        <span className={clsx(
          "text-[11px]",
          isDone ? (isDraw ? "text-yellow-400" : "text-green-400") : "text-slate-500"
        )}>
          {isDone ? (isDraw ? "平局" : "已结束") : timeLeft}
        </span>
        {isDone && (
          <span className="text-[11px] font-bold text-accent-cyan tabular-nums">
            {match.scoreA} : {match.scoreB}
          </span>
        )}
      </div>
    </div>
  );
}

export default function TournamentTool() {
  const matches = useTournamentStore((s) => s.matches);
  const [showForm, setShowForm] = useState(false);

  const stats = useCallback(() => {
    const completed = matches.filter((m) => m.scoreA !== null && m.scoreB !== null).length;
    const total = matches.length;
    const teamWins = new Map<string, number>();
    for (const m of matches) {
      if (m.winner === "A") teamWins.set(m.teamA, (teamWins.get(m.teamA) || 0) + 1);
      if (m.winner === "B") teamWins.set(m.teamB, (teamWins.get(m.teamB) || 0) + 1);
    }
    const topTeam = [...teamWins.entries()].sort((a, b) => b[1] - a[1])[0];
    return { total, completed, upcoming: total - completed, topTeam };
  }, [matches]);

  const s = stats();

  const sortedMatches = [...matches].sort((a, b) => {
    const da = `${a.date}T${a.time}`;
    const db = `${b.date}T${b.time}`;
    if (a.scoreA !== null && a.scoreB !== null && (b.scoreA === null || b.scoreB === null)) return 1;
    if ((a.scoreA === null || a.scoreB === null) && b.scoreA !== null && b.scoreB !== null) return -1;
    return da.localeCompare(db);
  });

  return (
    <GlassCard variant="heavy" className="max-w-2xl mx-auto" delay={100}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-yellow-500/10">
            <Trophy size={20} className="text-yellow-500" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">比赛日程</h3>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="gradient-btn flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white"
        >
          <Plus size={16} />
          添加赛程
        </button>
      </div>

      {/* Stats */}
      {matches.length > 0 && (
        <div className="grid grid-cols-4 gap-2 mb-4">
          <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5 text-center">
            <p className="text-[10px] text-slate-500">总赛程</p>
            <p className="text-sm font-bold text-slate-200">{s.total}</p>
          </div>
          <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5 text-center">
            <p className="text-[10px] text-slate-500">已完成</p>
            <p className="text-sm font-bold text-green-400">{s.completed}</p>
          </div>
          <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5 text-center">
            <p className="text-[10px] text-slate-500">待进行</p>
            <p className="text-sm font-bold text-accent-cyan">{s.upcoming}</p>
          </div>
          <div className="p-2 rounded-lg bg-white/[0.03] border border-white/5 text-center">
            <p className="text-[10px] text-slate-500">领先</p>
            {s.topTeam ? (
              <p className="text-xs font-bold text-yellow-400 truncate">{s.topTeam[0]}</p>
            ) : (
              <p className="text-sm text-slate-600">-</p>
            )}
          </div>
        </div>
      )}

      {showForm && <AddMatchForm onClose={() => setShowForm(false)} />}

      {sortedMatches.length === 0 && !showForm && (
        <div className="py-16 text-center">
          <Trophy size={32} className="text-slate-700 mx-auto mb-3" />
          <p className="text-sm text-slate-500">暂无赛程，点击上方按钮添加</p>
        </div>
      )}

      <div className="space-y-2">
        {sortedMatches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    </GlassCard>
  );
}