import { create } from "zustand";

export interface TournamentMatch {
  id: string;
  teamA: string;
  teamB: string;
  date: string;
  time: string;
  scoreA: number | null;
  scoreB: number | null;
  stage: string;
  winner: "A" | "B" | null;
}

interface TournamentStore {
  matches: TournamentMatch[];
  addMatch: (m: Omit<TournamentMatch, "id" | "winner">) => void;
  updateScore: (id: string, scoreA: number | null, scoreB: number | null) => void;
  removeMatch: (id: string) => void;
  getStats: () => { total: number; completed: number; upcoming: number };
}

function load(): TournamentMatch[] {
  try {
    const data = localStorage.getItem("tournament-matches");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function save(matches: TournamentMatch[]) {
  localStorage.setItem("tournament-matches", JSON.stringify(matches));
}

export const useTournamentStore = create<TournamentStore>((set, get) => ({
  matches: load(),
  addMatch: (m) => {
    const match: TournamentMatch = {
      ...m,
      id: crypto.randomUUID(),
      winner: null,
    };
    const next = [match, ...get().matches];
    save(next);
    set({ matches: next });
  },
  updateScore: (id, scoreA, scoreB) => {
    const next = get().matches.map((m) => {
      if (m.id !== id) return m;
      let winner: "A" | "B" | null = null;
      if (scoreA !== null && scoreB !== null) {
        winner = scoreA > scoreB ? "A" : scoreB > scoreA ? "B" : null;
      }
      return { ...m, scoreA, scoreB, winner };
    });
    save(next);
    set({ matches: next });
  },
  removeMatch: (id) => {
    const next = get().matches.filter((m) => m.id !== id);
    save(next);
    set({ matches: next });
  },
  getStats: () => {
    const matches = get().matches;
    const completed = matches.filter((m) => m.scoreA !== null && m.scoreB !== null).length;
    return { total: matches.length, completed, upcoming: matches.length - completed };
  },
}));