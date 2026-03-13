import { validSongs, type FifaSong } from "@/data/songs";
import type { RoundResult } from "@/lib/types";

function mulberry32(seed: number): () => number {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dateToSeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function getTodayStr(): string {
  return new Date().toISOString().split("T")[0];
}

/** Returns `count` deterministic songs for a given date via seeded PRNG. */
export function getDailySongs(dateStr: string, count = 5): FifaSong[] {
  const rng = mulberry32(dateToSeed(dateStr));
  const shuffled = [...validSongs].sort(() => rng() - 0.5);
  return shuffled.slice(0, count);
}

// --- localStorage ---

export interface DailyResult {
  date: string;
  score: number;
  correct: boolean;
  results: RoundResult[];
  difficulty: string;
  completedAt: string;
}

const DAILY_KEY = "tiki-tracka-daily";

function loadStore(): Record<string, DailyResult> {
  try {
    const raw = localStorage.getItem(DAILY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

export function getDailyResult(dateStr: string): DailyResult | null {
  return loadStore()[dateStr] ?? null;
}

export function hasPlayedToday(): boolean {
  return getDailyResult(getTodayStr()) !== null;
}

export function saveDailyResult(result: DailyResult): void {
  const store = loadStore();
  store[result.date] = result;
  const cutoff = Date.now() - 30 * 86400000;
  for (const key of Object.keys(store)) {
    if (new Date(key).getTime() < cutoff) delete store[key];
  }
  localStorage.setItem(DAILY_KEY, JSON.stringify(store));
}

export function getDailyStreak(): number {
  const store = loadStore();
  let streak = 0;
  const d = new Date();
  if (!store[getTodayStr()]) d.setDate(d.getDate() - 1);
  while (true) {
    const key = d.toISOString().split("T")[0];
    const result = store[key];
    if (!result || !result.correct) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

const EPOCH = new Date("2025-01-01").getTime();

export function generateDailyShareText(result: DailyResult): string {
  const dayNum = Math.floor((new Date(result.date).getTime() - EPOCH) / 86400000) + 1;
  const correctCount = result.results.filter(r => r.correct).length;
  const total = result.results.length;
  const pips = result.results.map(r => r.correct ? "\u2705" : "\u274C").join("");
  return `\u26BD\uD83C\uDFB5 Tiki-Tracka #${dayNum}\n${pips} ${correctCount}/${total} \u2014 ${result.score}pts\nDifficulty: ${result.difficulty}\n\nPlay today: tiki-tracka.com`;
}
